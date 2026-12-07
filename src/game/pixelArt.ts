/* eslint-disable @typescript-eslint/no-explicit-any */
import { ELEM_META, type ElementType } from './enemyDefs';
import { ENEMY_MODIFIERS } from './draftSystem';
import { RACES, normalizeAppearance, type RaceId, type HeroAppearance } from './racesAndAppearance';

function rect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function shadeHex(hex: string, factor: number): string {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#707a9c');
  if (!m) return hex || '#707a9c';
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * factor)));
  const r = c(parseInt(m[1], 16));
  const gr = c(parseInt(m[2], 16));
  const b = c(parseInt(m[3], 16));
  return '#' + ((1 << 24) + (r << 16) + (gr << 8) + b).toString(16).slice(1);
}

function rarPalette(it: any): { base: string; hi: string; dark: string; trim: string } {
  if (!it) return { base: '#5d6685', hi: '#8d97ba', dark: '#2a3047', trim: '#98a1bd' };
  if (it.rar === 4) return { base: '#d46a28', hi: '#ffb35c', dark: '#5e2810', trim: '#ffe066' };
  if (it.rar === 3) return { base: '#b89632', hi: '#ffe57a', dark: '#544012', trim: '#fff2b0' };
  if (it.rar === 2) return { base: '#4369b8', hi: '#8cb8ff', dark: '#1e3059', trim: '#7fe0ff' };
  if (it.rar === 1) return { base: '#348a54', hi: '#6de395', dark: '#174028', trim: '#a8f288' };
  return { base: '#707a9c', hi: '#aeb7d4', dark: '#30364c', trim: '#cfd6eb' };
}

export function drawDetailedHero(
  g: CanvasRenderingContext2D,
  P: any,
  hero: any,
  S: any,
  _curFloor: number
) {
  const x = Math.round(P.x);
  const y = Math.round(P.y);
  const f = P.face >= 0 ? 1 : -1;
  const gear = hero.gear || {};
  const helm = gear.helm;
  const arm = gear.armor;
  const grv = gear.greaves;
  const bts = gear.boots;
  const glv = gear.gloves;
  const blt = gear.belt;
  const amu = gear.amulet;
  const off = gear.off;
  const main = gear.main;

  const raceId: RaceId = (hero.race && RACES[hero.race as RaceId] ? hero.race : 'human') as RaceId;
  const race = RACES[raceId];
  const app: HeroAppearance = normalizeAppearance(hero.appearance, raceId);

  const skinBase = app.skin;
  const skinDark = shadeHex(skinBase, 0.78);
  const skinHi = shadeHex(skinBase, 1.15);
  const hairBase = app.hairColor;
  const hairDark = shadeHex(hairBase, 0.7);
  const hairHi = shadeHex(hairBase, 1.24);
  const cloakBase = app.cloakColor;
  const cloakDark = shadeHex(cloakBase, 0.62);
  const cloakHi = shadeHex(cloakBase, 1.28);

  const isSpectral = !!P.spectral;
  if (isSpectral) {
    g.save();
    g.globalAlpha = 0.78;
    // Ethereal soul ring beneath/around Spectral Form
    const sPulse = Math.sin(S.t * 6) * 2;
    const grad = g.createRadialGradient(x, y - 12, 2, x, y - 12, 18 + sPulse);
    grad.addColorStop(0, 'rgba(130, 245, 255, 0.55)');
    grad.addColorStop(0.6, 'rgba(182, 128, 255, 0.25)');
    grad.addColorStop(1, 'rgba(130, 245, 255, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y - 12, 18 + sPulse, 0, Math.PI * 2);
    g.fill();
  }

  const customTrim = app.trimColor || '';
  const armP = isSpectral
    ? { base: '#58b7cc', hi: '#c2fbff', dark: '#274f78', trim: '#e0b3ff' }
    : arm
      ? arm.u === 'glass'
        ? { base: '#b82a44', hi: '#ff708c', dark: '#4a101d', trim: customTrim || '#ffe066' }
        : { ...rarPalette(arm), trim: customTrim || rarPalette(arm).trim }
      : {
          base: cloakBase,
          hi: cloakHi,
          dark: cloakDark,
          trim:
            customTrim ||
            (hero.cls === 'melee'
              ? '#f2c14e'
              : hero.cls === 'ranger'
                ? '#b8864b'
                : hero.cls === 'summoner'
                  ? '#9bf2ea'
                  : hero.cls === 'thief'
                    ? '#f472b6'
                    : '#7fe0ff')
        };

  const showHelm = !!(helm && !app.hideHelm);
  const helmP = showHelm
    ? helm.u === 'last'
      ? { base: '#d9a432', hi: '#fff08a', dark: '#69470e', trim: '#ffffff' }
      : rarPalette(helm)
    : null;
  const grvP = grv ? rarPalette(grv) : { base: '#3d4561', hi: '#5c668a', dark: '#1e2233', trim: '#6b759c' };
  const btsP = bts
    ? bts.u === 'cinder'
      ? { base: '#c44a21', hi: '#ff9a47', dark: '#4f1b0a', trim: '#ffe066' }
      : rarPalette(bts)
    : { base: '#2c3145', hi: '#4a526e', dark: '#151824', trim: '#5c6582' };
  const glvP = glv
    ? glv.u === 'dull'
      ? { base: '#6f778f', hi: '#b5bdd6', dark: '#2c3140', trim: '#eef0f7' }
      : rarPalette(glv)
    : { base: skinDark, hi: skinBase, dark: shadeHex(skinBase, 0.6), trim: skinHi };

  // Co-op Downed state: kneeling distress silhouette + pulsing rescue ring
  if (P.downed) {
    const pulse = 0.55 + Math.sin(S.t * 7) * 0.35;
    g.save();
    g.strokeStyle = `rgba(255, 93, 108, ${pulse.toFixed(2)})`;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(x, y - 6, 12 + Math.sin(S.t * 5) * 2, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(x - 8, y - 1, 16, 2);
    // Kneeling body & bowed head
    rect(g, x - 6, y - 10, 12, 8, '#10131e');
    rect(g, x - 5, y - 9, 10, 6, armP.dark);
    rect(g, x - 4, y - 9, 8, 3, armP.base);
    rect(g, x + f * 2 - 3, y - 15, 7, 6, '#10131e');
    rect(g, x + f * 2 - 2, y - 14, 5, 4, skinDark);
    rect(g, x + f * 2 - 2, y - 15, 5, 2, hairDark);
    // Floating red cross rescue beacon
    const by = y - 25 + Math.round(Math.sin(S.t * 6) * 2);
    rect(g, x - 4, by - 4, 8, 8, 'rgba(16,19,30,0.85)');
    rect(g, x - 1, by - 3, 2, 6, '#ff5d6c');
    rect(g, x - 3, by - 1, 6, 2, '#ff5d6c');
    g.restore();
    if (isSpectral) g.restore();
    return;
  }

  // Roll animation with glowing afterimages
  if (P.roll > 0) {
    g.globalAlpha = 0.28;
    rect(g, x - f * 12 - 5, y - 11, 10, 10, cloakHi);
    g.globalAlpha = 0.5;
    rect(g, x - f * 6 - 5, y - 11, 10, 10, armP.hi);
    g.globalAlpha = 1;
    rect(g, x - 7, y - 12, 14, 12, '#10131e');
    rect(g, x - 6, y - 11, 12, 10, armP.base);
    rect(g, x - 4, y - 9, 8, 6, armP.hi);
    rect(g, x - 2, y - 7, 4, 2, armP.trim);
    if (isSpectral) g.restore();
    return;
  }

  // Momentum wind streaks when moving fast or carrying Momentum stacks
  const speedAbs = Math.abs(P.vx || 0);
  if (speedAbs > 135 || (P.momentum || 0) >= 3) {
    const streakCol = (P.momentum || 0) >= 5 ? '#ffe066' : '#7fe0ff';
    g.globalAlpha = 0.5;
    rect(g, x - f * 12, y - 16, f * -8, 1, streakCol);
    rect(g, x - f * 10, y - 10, f * -10, 1, streakCol);
    rect(g, x - f * 11, y - 5, f * -6, 1, streakCol);
    g.globalAlpha = 1;
  }

  // Wall-slide friction sparks
  const wallSliding = !!(P.wallSlide && P.wallDir);
  if (wallSliding) {
    const wx = x + P.wallDir * 5;
    if (Math.floor(S.t * 16) % 2 === 0) {
      rect(g, wx, y - 14, 2, 2, '#eef0f7');
      rect(g, wx - P.wallDir, y - 6, 2, 2, '#ffe066');
    }
  }

  // Racial ambient motes (Ashborn embers, Gloomkin wisps, Frostborn snow motes)
  if (race.traits.auraColor) {
    const mY = y - 12 - ((S.t * 16) % 14);
    const mX = x + Math.sin(S.t * 5) * 7;
    g.globalAlpha = 0.65;
    rect(g, mX, mY, 2, 2, race.traits.auraColor);
    g.globalAlpha = 1;
  }

  // Custom Ambient Aura (Embers, Frost, Arcane, Shadow, Golden)
  const auraSt = app.auraStyle || 'none';
  if (auraSt !== 'none') {
    const auraCols: Record<string, [string, string]> = {
      embers: ['#fb923c', '#fde047'],
      frost: ['#38bdf8', '#e0f2fe'],
      arcane: ['#a855f7', '#7fe0ff'],
      shadow: ['#4c1d95', '#c084fc'],
      golden: ['#f59e0b', '#fef08a']
    };
    const [ac1, ac2] = auraCols[auraSt] || ['#7fe0ff', '#ffffff'];
    g.globalAlpha = 0.72;
    for (let ai = 0; ai < 3; ai++) {
      const ang = S.t * (auraSt === 'arcane' ? 4.2 : 2.8) + ai * 2.1;
      const ax = x + Math.cos(ang) * (8 + (ai % 2) * 2);
      const ay =
        auraSt === 'embers' || auraSt === 'golden'
          ? y - 5 - ((S.t * 18 + ai * 7) % 20)
          : y - 13 + Math.sin(ang * 1.4) * 5;
      rect(g, ax, ay, 2, 2, ai % 2 === 0 ? ac1 : ac2);
    }
    g.globalAlpha = 1;
  }

  const moving = Math.abs(P.vx || 0) > 8 && P.onGround;
  const stride = moving ? Math.sin((P.walkT || 0) * 1.4) : 0;
  const step = moving ? Math.round(stride * 2.4) : 0;
  const bob = moving ? (Math.abs(step) > 1 ? -1 : 0) : Math.floor(S.t * 2.5) % 2;
  const air = !P.onGround;

  // Stature proportions based on Race
  const stout = race.traits.stature === 'stout';
  const tall = race.traits.stature === 'tall';
  const headOffY = stout ? 1 : tall ? -2 : 0;
  const torsoW = stout ? 10 : 8;

  // Ground shadow
  if (P.onGround) {
    g.fillStyle = 'rgba(0,0,0,0.38)';
    g.fillRect(x - 6, y - 1, 12, 2);
  }

  // Determine distinct Armor & Helm visual archetypes (Robes vs Leather Cloak/Jerkin vs Heavy Plate vs Hybrids)
  const detectArmArchetype = (it: any): 'es' | 'ev' | 'ar' | 'ar_ev' | 'ar_es' | 'ev_es' => {
    const b = String(it?.base || '');
    if (b.startsWith('es_')) return 'es';
    if (b.startsWith('ev_')) return 'ev';
    if (b.startsWith('hy_ar_ev')) return 'ar_ev';
    if (b.startsWith('hy_ar_es')) return 'ar_es';
    if (b.startsWith('hy_ev_es')) return 'ev_es';
    if (!it && (hero.cls === 'mage' || hero.cls === 'summoner')) return 'es';
    if (!it && (hero.cls === 'ranger' || hero.cls === 'thief')) return 'ev';
    return 'ar';
  };
  const armArch = detectArmArchetype(arm);
  const helmArch = detectArmArchetype(helm);

  // Back Style (Cloak, Tattered Mantle, Scarf, Feathered Wings, Shadow Wings, Explorer Pack, or None)
  const backSt = app.backStyle || 'cloak';
  const cloakSway = Math.round(Math.sin(S.t * 7 + (moving ? 2 : 0)) * 1.5) - (moving ? f * 2 : 0);
  const isCloakHeavy = armArch === 'ev' || armArch === 'ev_es';
  const cMain = arm && arm.u === 'glass' ? armP.base : armArch === 'ev' ? armP.dark : armArch === 'es' ? armP.base : cloakBase;
  const cDk = arm && arm.u === 'glass' ? armP.dark : armArch === 'ev' ? '#1e2b24' : armArch === 'es' ? armP.dark : cloakDark;
  if (backSt === 'wings_feathered') {
    const flap = Math.round(Math.sin(S.t * (air ? 16 : 6)) * (air ? 3 : 1.5));
    const wx = x - f * 4;
    const wy = y - 16 + bob + headOffY + flap;
    // Layered Terraria-grade angelic feathered wings
    rect(g, wx - (f > 0 ? 10 : -1), wy - 2, 10, 11, '#090b14');
    rect(g, wx - (f > 0 ? 9 : 0), wy - 1, 8, 9, '#cbd5e1');
    rect(g, wx - (f > 0 ? 8 : 0), wy, 7, 5, '#f8fafc');
    rect(g, wx - (f > 0 ? 9 : 1), wy - 1, 5, 2, armP.trim);
    rect(g, wx - (f > 0 ? 7 : 1), wy + 6, 4, 2, '#94a3b8');
  } else if (backSt === 'wings_shadow') {
    const flap = Math.round(Math.sin(S.t * (air ? 15 : 5.5)) * (air ? 3 : 1.5));
    const wx = x - f * 4;
    const wy = y - 16 + bob + headOffY + flap;
    // Jagged dark-abyssal bat wings with glowing arcane ribs
    rect(g, wx - (f > 0 ? 10 : -1), wy - 3, 10, 11, '#090b14');
    rect(g, wx - (f > 0 ? 9 : 0), wy - 2, 8, 8, '#2e1065');
    rect(g, wx - (f > 0 ? 8 : 1), wy - 1, 6, 5, '#4c1d95');
    rect(g, wx - (f > 0 ? 9 : 0), wy - 2, 7, 1, '#c084fc');
    rect(g, wx - (f > 0 ? 10 : 8), wy - 4, 2, 3, '#a855f7');
  } else if (backSt === 'scarf') {
    const scWave = Math.round(Math.sin(S.t * 9) * 1.5);
    const sx = x - f * 4 + cloakSway;
    const sy = y - 15 + bob + headOffY;
    rect(g, sx - (f > 0 ? 6 : 0), sy, 7, 4, '#090b14');
    rect(g, sx - (f > 0 ? 5 : -1), sy + 1, 5, 2, cloakBase);
    rect(g, sx - (f > 0 ? 8 : -2), sy + 2 + scWave, 5, 3, '#090b14');
    rect(g, sx - (f > 0 ? 7 : -1), sy + 3 + scWave, 3, 1, armP.trim);
  } else if (backSt === 'pack') {
    const px = x - f * 5 - (f > 0 ? 3 : -1);
    const py = y - 15 + bob + headOffY;
    rect(g, px - 1, py - 1, 6, 9, '#090b14');
    rect(g, px, py, 4, 7, '#6b4226');
    rect(g, px, py, 4, 2, '#9a633b');
    rect(g, px + 1, py + 3, 2, 2, armP.trim);
    rect(g, px, py - 2, 4, 2, cloakBase); // rolled bedroll
  } else if (backSt === 'tattered') {
    const cloakW = isCloakHeavy ? 7 : 6;
    const cx0 = x - f * 4 + cloakSway - (f > 0 ? cloakW - 1 : 0);
    const cy0 = y - 15 + bob + headOffY;
    rect(g, cx0, cy0, cloakW, 10 - headOffY, '#090b14');
    rect(g, cx0 + 1, cy0 + 1, cloakW - 2, 8 - headOffY, cDk);
    rect(g, cx0 + 1, cy0 + 1, Math.max(2, cloakW - 3), 5 - headOffY, cMain);
    // Ragged shredded tail strips
    rect(g, cx0, cy0 + 9 - headOffY, 2, 3, cDk);
    rect(g, cx0 + 3, cy0 + 10 - headOffY, 2, 3, cMain);
  } else if (backSt !== 'none') {
    const cloakW = isCloakHeavy ? 7 : 5;
    rect(g, x - f * 4 + cloakSway - (f > 0 ? cloakW - 1 : 0), y - 15 + bob + headOffY, cloakW, 12 - headOffY, '#090b14');
    rect(g, x - f * 4 + cloakSway - (f > 0 ? cloakW - 2 : -1), y - 14 + bob + headOffY, cloakW - 2, 10 - headOffY, cDk);
    rect(g, x - f * 3 + cloakSway - (f > 0 ? cloakW - 3 : 0), y - 14 + bob + headOffY, Math.max(2, cloakW - 3), 8 - headOffY, cMain);
    rect(g, x - f * 4 + cloakSway - (f > 0 ? cloakW - 2 : -1), y - 5 + bob, cloakW - 2, 1, armP.trim);
  }

  // Back Quiver if equipped
  if (off && off.base === 'quiver') {
    const qp = rarPalette(off);
    rect(g, x - f * 6 - 1, y - 17 + bob + headOffY, 4, 10, '#10131e');
    rect(g, x - f * 6, y - 16 + bob + headOffY, 2, 8, qp.base);
    rect(g, x - f * 6, y - 18 + bob + headOffY, 2, 2, off.u === 'pierce' ? '#ffe066' : '#eef0f7');
    rect(g, x - f * 5, y - 17 + bob + headOffY, 1, 2, '#ff7a3d');
  }

  // Legs & Greaves + Boots (Slippers for ES, Striders for EV, Sabatons for Plate)
  const lLegX = air ? x - 4 : x - 3 + step;
  const rLegX = air ? x + 1 : x + 1 - step;
  const lLegY = (air ? y - 6 : y - 7) + (tall ? -1 : 0);
  const rLegY = (air ? y - 7 : y - 7) + (tall ? -1 : 0);
  const legH = tall ? 8 : 7;
  const btsArch = detectArmArchetype(bts);
  rect(g, lLegX - 1, lLegY, 5, legH, '#10131e');
  rect(g, rLegX - 1, rLegY, 5, legH, '#10131e');
  rect(g, lLegX, lLegY, 3, legH - 3, grvP.base);
  rect(g, lLegX, lLegY, 1, legH - 4, grvP.hi);
  rect(g, rLegX, rLegY, 3, legH - 3, grvP.dark);
  rect(g, rLegX + 1, rLegY, 1, legH - 4, grvP.base);
  // Boots / Slippers
  if (btsArch === 'es') {
    rect(g, lLegX, lLegY + legH - 2, 3, 2, btsP.hi);
    rect(g, rLegX, rLegY + legH - 2, 3, 2, btsP.base);
    rect(g, lLegX + 1, lLegY + legH - 2, 1, 1, '#7fe0ff');
  } else {
    rect(g, lLegX, lLegY + legH - 3, 3, 3, btsP.base);
    rect(g, lLegX + (f > 0 ? 1 : 0), lLegY + legH - 3, 2, 1, btsP.hi);
    rect(g, rLegX, rLegY + legH - 3, 3, 3, btsP.dark);
    rect(g, rLegX + (f > 0 ? 1 : 0), rLegY + legH - 3, 2, 1, btsP.base);
    if (btsArch === 'ev') {
      // Leather boot cuff
      rect(g, lLegX, lLegY + legH - 3, 3, 1, '#c48a54');
      rect(g, rLegX, rLegY + legH - 3, 3, 1, '#8a5a3c');
    }
  }
  if (bts && bts.u === 'cinder') {
    rect(g, lLegX - f * 2, y - 2, 2, 2, Math.floor(S.t * 12) % 2 ? '#ff7a3d' : '#ffe066');
  } else if (bts && bts.rar >= 3) {
    rect(g, lLegX - f * 1, lLegY + legH - 3, 1, 2, btsP.trim);
  }

  // Torso: Distinct Silhouettes for Pure ES Robes, Pure Evasion Leather Jerkin/Cloak, Pure Plate, and Hybrids!
  const tx = x - Math.floor(torsoW / 2);
  const ty = y - 14 + bob + headOffY;

  if (armArch === 'es') {
    // PURE ENERGY SHIELD: Flowing Silk Robes (long hem draping over legs, mystic collar & sash, NO metal pauldrons!)
    const robeSway = moving ? Math.round(stride * 1.2) : 0;
    rect(g, tx - 1, ty - 1, torsoW + 2, 13, '#10131e');
    rect(g, tx, ty, torsoW, 11, armP.base);
    rect(g, tx + 1, ty, torsoW - 2, 4, armP.hi);
    // Flowing flared lower robe skirt with arcane border
    rect(g, tx - 1 + robeSway, ty + 7, torsoW + 2, 5, '#10131e');
    rect(g, tx + robeSway, ty + 7, torsoW, 4, armP.dark);
    rect(g, tx + robeSway, ty + 10, torsoW, 1, armP.trim);
    // Mystic center stole / rune sash & upturned silk collar
    rect(g, x - 1, ty, 2, 10, armP.trim);
    rect(g, x, ty + 2, 1, 6, '#7fe0ff');
    rect(g, tx - 1, ty - 1, 2, 2, armP.hi);
    rect(g, tx + torsoW - 1, ty - 1, 2, 2, armP.hi);
  } else if (armArch === 'ev') {
    // PURE EVASION: Fitted Leather Jerkin, Diagonal Bandolier & Draped Cloak Collar (NO bulky plate pauldrons!)
    rect(g, tx - 1, ty - 1, torsoW + 2, 9, '#10131e');
    rect(g, tx, ty, torsoW, 7, armP.dark);
    rect(g, tx + 1, ty + 1, torsoW - 2, 5, armP.base);
    // Draped ranger scarf / hood collar across upper chest
    rect(g, tx - 1, ty - 1, torsoW + 2, 2, cloakBase);
    rect(g, tx, ty - 1, torsoW, 1, cloakHi);
    // Diagonal leather bandolier strap + silver buckle
    rect(g, tx + 1, ty + 1, 2, 1, '#c48a54');
    rect(g, tx + 2, ty + 2, 2, 1, '#c48a54');
    rect(g, tx + 3, ty + 3, 2, 1, '#f2c14e');
    rect(g, tx + 4, ty + 4, 2, 1, '#c48a54');
    rect(g, tx + 5, ty + 5, 2, 1, '#8a5a3c');
  } else if (armArch === 'ev_es') {
    // HYBRID EVASION + ES: Shadowsilk Trenchcoat with glowing mystic lapels & sleek scarf
    rect(g, tx - 1, ty - 1, torsoW + 2, 11, '#10131e');
    rect(g, tx, ty, torsoW, 9, armP.dark);
    rect(g, tx + 1, ty, torsoW - 2, 5, armP.base);
    rect(g, tx - 1, ty - 1, torsoW + 2, 2, '#1e273d');
    rect(g, x - 1, ty + 1, 2, 8, '#7fe0ff');
    rect(g, tx, ty + 8, torsoW, 1, armP.trim);
  } else if (armArch === 'ar_es') {
    // HYBRID ARMOR + ES: Templar Saintplate (Steel Chest + Draped Runic Cloth Tabard + Light Pauldrons)
    rect(g, tx - 1, ty - 1, torsoW + 2, 11, '#10131e');
    rect(g, tx, ty, torsoW, 7, armP.base);
    rect(g, tx + 1, ty, torsoW - 3, 3, armP.hi);
    // Center cloth tabard hanging over legs with arcane trim
    rect(g, x - 2, ty + 2, 4, 8, '#2b3963');
    rect(g, x - 1, ty + 3, 2, 6, armP.trim);
    rect(g, x, ty + 4, 1, 3, '#7fe0ff');
    // Light paladin pauldrons
    rect(g, tx - 2, ty - 1, 3, 3, '#10131e');
    rect(g, tx + torsoW - 1, ty - 1, 3, 3, '#10131e');
    rect(g, tx - 1, ty, 2, 2, armP.hi);
    rect(g, tx + torsoW - 1, ty, 2, 2, armP.hi);
  } else if (armArch === 'ar_ev') {
    // HYBRID ARMOR + EVASION: Riveted Brigandine Hauberk + Sleek Shoulder Guards
    rect(g, tx - 1, ty - 1, torsoW + 2, 9, '#10131e');
    rect(g, tx, ty, torsoW, 7, armP.base);
    rect(g, tx + 1, ty + 1, torsoW - 2, 1, armP.hi);
    rect(g, tx + 1, ty + 3, torsoW - 2, 1, armP.hi);
    rect(g, tx + 1, ty + 5, torsoW - 2, 1, armP.dark);
    // Rivet studs
    rect(g, tx + 1, ty + 2, 1, 1, '#f2c14e');
    rect(g, tx + torsoW - 2, ty + 2, 1, 1, '#f2c14e');
    rect(g, tx - 1, ty - 1, 2, 3, armP.hi);
    rect(g, tx + torsoW - 1, ty - 1, 2, 3, armP.hi);
  } else {
    // PURE ARMOR: Heavy Forged Plate Cuirass + Massive Layered Steel Pauldrons
    rect(g, tx - 1, ty - 1, torsoW + 2, 9, '#10131e');
    rect(g, tx, ty, torsoW, 7, armP.base);
    rect(g, tx + 1, ty, torsoW - 3, 3, armP.hi);
    rect(g, tx, ty + 5, torsoW, 2, armP.dark);
    rect(g, x - 1, ty + 1, 2, 4, armP.trim);
    // Heavy steel plate pauldrons
    if (arm || stout) {
      const pxL = tx - 2;
      const pxR = tx + torsoW - 1;
      rect(g, pxL, ty - 2, 3, 5, '#10131e');
      rect(g, pxR, ty - 2, 3, 5, '#10131e');
      rect(g, pxL + 1, ty - 1, 2, 3, armP.hi);
      rect(g, pxR, ty - 1, 2, 3, armP.hi);
      rect(g, pxL + 1, ty + 2, 2, 1, armP.dark);
      rect(g, pxR, ty + 2, 2, 1, armP.dark);
      if (arm && (arm.rar >= 3 || arm.u === 'glass' || arm.u === 'citadel_plate')) {
        rect(g, pxL, ty - 2, 1, 2, armP.trim);
        rect(g, pxR + 2, ty - 2, 1, 2, armP.trim);
      }
    }
  }

  // Belt & Class-Specific Buckle Rendering
  if (blt) {
    const bp = rarPalette(blt);
    const bb = String(blt.base || 'belt');
    rect(g, tx - 1, ty + 6, torsoW + 2, 2, '#090b14');
    if (bb === 'belt_vanguard') {
      // Warrior Ironclad Warbelt: armored plate segments + diamond steel/gold buckle
      rect(g, tx, ty + 6, torsoW, 2, '#475569');
      rect(g, tx + 1, ty + 6, torsoW - 2, 1, '#94a3b8');
      rect(g, x - 2, ty + 5, 4, 3, '#090b14');
      rect(g, x - 1, ty + 6, 2, 2, '#f59e0b');
      rect(g, x, ty + 6, 1, 1, '#fef08a');
    } else if (bb === 'belt_stalker') {
      // Ranger Gale-Leather Bandolier: leather strap + emerald clasp + side pouches
      rect(g, tx, ty + 6, torsoW, 2, '#5c3c24');
      rect(g, tx, ty + 6, 2, 2, '#8a5a3c');
      rect(g, tx + torsoW - 2, ty + 6, 2, 2, '#8a5a3c');
      rect(g, x - 1, ty + 6, 2, 2, '#22c55e');
      rect(g, x, ty + 6, 1, 1, '#bbf7d0');
    } else if (bb === 'belt_arcanist') {
      // Mage Astral Silk Sash: royal blue silk + cyan gem + hanging sash tail
      rect(g, tx, ty + 6, torsoW, 2, '#1e3a8a');
      rect(g, x - 1, ty + 6, 2, 2, '#7fe0ff');
      rect(g, x, ty + 8, 2, 3, '#38bdf8');
    } else if (bb === 'belt_shepherd') {
      // Summoner Ossuary Soul-Cincture: dark bone links + cyan soul-lantern clasp
      rect(g, tx, ty + 6, torsoW, 2, '#334155');
      rect(g, x - 2, ty + 6, 1, 1, '#cbd5e1');
      rect(g, x + 1, ty + 6, 1, 1, '#cbd5e1');
      rect(g, x - 1, ty + 6, 2, 2, '#5eead4');
      rect(g, x, ty + 6, 1, 1, '#ffffff');
    } else if (bb === 'belt_cutthroat') {
      // Thief Shadow-Blade Utility Belt: obsidian leather + glowing venom vial & violet clasp
      rect(g, tx, ty + 6, torsoW, 2, '#1f2937');
      rect(g, tx + 1, ty + 6, 1, 2, '#4ade80'); // poison vial
      rect(g, x - 1, ty + 6, 2, 2, '#f472b6');
      rect(g, tx + torsoW - 2, ty + 6, 1, 2, '#e2e8f0'); // knife hilt
    } else {
      rect(g, tx, ty + 6, torsoW, 2, bp.dark);
      rect(g, x - 1, ty + 6, 2, 2, blt.u === 'alch' ? '#54d17a' : bp.trim);
      if (blt.u === 'alch') {
        rect(g, x - 3, ty + 6, 1, 2, '#ff5d6c');
        rect(g, x + 2, ty + 6, 1, 2, '#7fe0ff');
      }
    }
  } else if (armArch !== 'es') {
    rect(g, tx, ty + 6, torsoW, 1, '#262b3d');
  }

  // Amulet glowing pendant
  if (amu) {
    const ap = rarPalette(amu);
    rect(g, x - 1, ty, 2, 2, amu.u === 'rolls' ? '#d9a8ff' : ap.trim);
  }

  // Head & Face
  const hy = y - 21 + bob + headOffY;
  // Racial Pointed Ears (drawn behind/beside head)
  if (race.traits.ears === 'pointed') {
    rect(g, x - 6, hy + 2, 3, 2, '#10131e');
    rect(g, x + 3, hy + 2, 3, 2, '#10131e');
    rect(g, x - 5, hy + 2, 2, 1, skinBase);
    rect(g, x + 3, hy + 2, 2, 1, skinBase);
  }

  rect(g, x - 4, hy, 8, 7, '#10131e');
  rect(g, x - 3, hy + 1, 6, 5, skinBase);
  rect(g, x - 3, hy + 1, 4, 1, skinHi);
  rect(g, x - 3, hy + 5, 6, 1, skinDark);

  // Face Detail (under hair/helm)
  if (app.detail === 'scar') {
    rect(g, x + (f > 0 ? -1 : 1), hy + 2, 1, 3, '#a63848');
    rect(g, x + (f > 0 ? 0 : 0), hy + 3, 1, 1, '#d96473');
  } else if (app.detail === 'warpaint') {
    rect(g, x - 2, hy + 4, 2, 1, cloakHi);
    rect(g, x + 1, hy + 4, 2, 1, cloakHi);
  } else if (app.detail === 'fangs') {
    rect(g, x - 2, hy + 5, 1, 1, '#ffffff');
    rect(g, x + 1, hy + 5, 1, 1, '#ffffff');
  } else if (app.detail === 'runes') {
    rect(g, x - 2, hy + 2, 1, 3, '#7fe0ff');
    rect(g, x + 2, hy + 2, 1, 3, '#c084fc');
  }

  // Eyes (glowing for certain races or ascended heroes)
  const eyeCol = hero.asc && !race.traits.eyeGlow ? '#ffe066' : app.eyeColor;
  rect(g, x + (f > 0 ? 1 : -3), hy + 3, 2, 2, eyeCol);
  if (race.traits.eyeGlow || hero.asc) {
    rect(g, x + (f > 0 ? 1 : -2), hy + 3, 1, 1, '#ffffff');
  } else {
    rect(g, x + (f > 0 ? -1 : 0), hy + 3, 1, 1, '#ffffff');
  }

  // Additional Face Accessories (Eyepatch, Monocle, Bandana Mask, Goggles, Halo + 6 new v1.2.0 details)
  if (app.detail === 'eyepatch') {
    rect(g, x - 3, hy + 2, 6, 1, '#181a26');
    rect(g, x + (f > 0 ? 1 : -3), hy + 3, 2, 2, '#10131e');
  } else if (app.detail === 'monocle') {
    rect(g, x + (f > 0 ? 0 : -3), hy + 2, 3, 3, '#f2c14e');
    rect(g, x + (f > 0 ? 1 : -2), hy + 3, 1, 1, '#9bf2ea');
  } else if (app.detail === 'mask') {
    rect(g, x - 3, hy + 4, 6, 3, '#171926');
    rect(g, x - 2, hy + 4, 4, 2, cloakDark);
    rect(g, x - 2, hy + 4, 4, 1, cloakHi);
  } else if (app.detail === 'goggles') {
    rect(g, x - 4, hy + 1, 8, 2, '#4a3525');
    rect(g, x - 3, hy + 1, 2, 2, '#7fe0ff');
    rect(g, x + 1, hy + 1, 2, 2, '#7fe0ff');
  } else if (app.detail === 'halo') {
    const hBob = Math.round(Math.sin(S.t * 4.5) * 1);
    rect(g, x - 4, hy - 5 + hBob, 8, 1, '#ffe066');
    rect(g, x - 3, hy - 6 + hBob, 6, 1, '#fff6c2');
  } else if (app.detail === 'visor') {
    rect(g, x - 3, hy + 2, 6, 3, '#090b14');
    rect(g, x - 2, hy + 3, 5, 1, armP.trim);
    rect(g, x + (f > 0 ? 1 : -2), hy + 3, 2, 1, '#ffffff');
  } else if (app.detail === 'oni_mask') {
    rect(g, x - 3, hy + 4, 6, 3, '#7f1d1d');
    rect(g, x - 2, hy + 4, 4, 2, '#dc2626');
    rect(g, x - 2, hy + 5, 1, 1, '#ffffff');
    rect(g, x + 1, hy + 5, 1, 1, '#ffffff');
  } else if (app.detail === 'horns_mini') {
    rect(g, x - 4, hy - 2, 2, 2, '#1e1b4b');
    rect(g, x - 5, hy - 3, 1, 2, armP.trim);
    rect(g, x + 2, hy - 2, 2, 2, '#1e1b4b');
    rect(g, x + 4, hy - 3, 1, 2, armP.trim);
  } else if (app.detail === 'astral_tats') {
    rect(g, x - 2, hy + 2, 1, 1, '#38bdf8');
    rect(g, x - 2, hy + 4, 2, 1, '#facc15');
    rect(g, x + 2, hy + 3, 1, 2, '#c084fc');
  } else if (app.detail === 'plague_beak') {
    rect(g, x - 3, hy + 2, 6, 4, '#18181b');
    rect(g, x + (f > 0 ? 2 : -6), hy + 4, 4, 2, '#27272a');
    rect(g, x + (f > 0 ? 4 : -7), hy + 5, 2, 1, '#a16207');
    rect(g, x + (f > 0 ? 1 : -2), hy + 3, 2, 1, '#facc15');
  } else if (app.detail === 'eye_flame') {
    const fl = Math.floor(S.t * 14) % 2;
    const ex = x + (f > 0 ? 1 : -3);
    rect(g, ex, hy + 2 - fl, 2, 2, '#fb923c');
    rect(g, ex - f * 1, hy + 1 - fl, 2, 2, '#fde047');
    rect(g, ex, hy + 3, 1, 1, '#ffffff');
  }

  // Beard detail
  if (app.detail === 'beard') {
    rect(g, x - 3, hy + 5, 6, 2, hairDark);
    rect(g, x - 2, hy + 6, 4, 2, hairBase);
    rect(g, x - 1, hy + 7, 2, 1, hairHi);
  }

  // Helmet / Cowl / Circlet OR Custom Hair Style
  if (showHelm && helmP) {
    if (helmArch === 'es') {
      // PURE ES: Silk Circlet / Scholar Diadem (keeps hair visible + glowing arcane forehead gem!)
      rect(g, x - 4, hy - 1, 8, 2, hairBase);
      rect(g, x - 4, hy, 8, 2, helmP.base);
      rect(g, x - 3, hy, 6, 1, helmP.trim);
      rect(g, x + (f > 0 ? 0 : -2), hy, 2, 2, '#7fe0ff');
      rect(g, x + (f > 0 ? 0 : -1), hy, 1, 1, '#ffffff');
      if (helm.rar >= 3) {
        rect(g, x - 1, hy - 2, 2, 2, helmP.trim);
      }
    } else if (helmArch === 'ev' || helmArch === 'ev_es') {
      // PURE EVASION / SHADOWSILK: Draped Ranger Hood / Cowl framing face
      rect(g, x - 5, hy - 2, 10, 4, '#10131e');
      rect(g, x - 4, hy - 1, 8, 3, helmP.dark);
      rect(g, x - 3, hy - 1, 6, 2, helmP.base);
      rect(g, x - 2, hy - 1, 4, 1, helmP.hi);
      // Pointed hood tail behind head + side drapes
      rect(g, x - f * 5 - (f > 0 ? 1 : -1), hy, 3, 5, helmP.dark);
      rect(g, x - f * 4, hy + 1, 2, 5, helmP.base);
      if (helmArch === 'ev_es') {
        // Mirage face veil / glowing arcane trim
        rect(g, x - 3, hy + 4, 6, 2, '#1c1833');
        rect(g, x - 2, hy + 4, 4, 1, '#7fe0ff');
      }
    } else if (helmArch === 'ar_es') {
      // HYBRID ARMOR+ES: Open-faced Templar Crown
      rect(g, x - 4, hy - 2, 8, 3, '#10131e');
      rect(g, x - 4, hy - 1, 8, 2, helmP.base);
      rect(g, x - 4, hy - 2, 2, 2, helmP.trim);
      rect(g, x - 1, hy - 3, 2, 3, '#ffe066');
      rect(g, x + 2, hy - 2, 2, 2, helmP.trim);
      rect(g, x, hy - 1, 1, 1, '#7fe0ff');
    } else {
      // PURE ARMOR / BRIGANDINE: Full Steel Greathelm with visor & crest
      rect(g, x - 5, hy - 1, 10, 4, '#10131e');
      rect(g, x - 4, hy, 8, 3, helmP.base);
      rect(g, x - 3, hy, 5, 1, helmP.hi);
      rect(g, x - 4, hy + 2, 1, 4, helmP.dark);
      rect(g, x + 3, hy + 2, 1, 4, helmP.dark);
      if (helm.u === 'last') {
        rect(g, x - 4, hy - 3, 2, 3, '#ffe066');
        rect(g, x - 1, hy - 4, 2, 4, '#fff6a8');
        rect(g, x + 2, hy - 3, 2, 3, '#ffe066');
        rect(g, x + (f > 0 ? 0 : -2), hy + 3, 3, 1, '#ff5d6c');
      } else if (helm.rar >= 3) {
        rect(g, x - 1, hy - 3, 3, 3, helmP.trim);
        rect(g, x - f * 3, hy - 2, 2, 2, '#ff5d6c');
      } else if (helm.rar === 2) {
        rect(g, x - 5, hy - 2, 2, 2, helmP.trim);
        rect(g, x + 3, hy - 2, 2, 2, helmP.trim);
      }
    }
  } else {
    const hs = app.hairStyle;
    if (hs === 'spiky') {
      rect(g, x - 4, hy - 2, 8, 4, hairDark);
      rect(g, x - 3, hy - 2, 6, 3, hairBase);
      rect(g, x - 4, hy - 3, 2, 2, hairHi);
      rect(g, x - 1, hy - 4, 2, 3, hairHi);
      rect(g, x + 2, hy - 3, 2, 2, hairBase);
    } else if (hs === 'long') {
      rect(g, x - 4, hy - 1, 8, 3, hairBase);
      rect(g, x - 3, hy - 1, 5, 1, hairHi);
      rect(g, x - f * 4 - (f > 0 ? 1 : -1), hy + 1, 3, 7, hairDark);
      rect(g, x - f * 3 - (f > 0 ? 1 : 0), hy + 1, 2, 6, hairBase);
    } else if (hs === 'ponytail') {
      rect(g, x - 4, hy - 1, 8, 3, hairBase);
      rect(g, x - 2, hy - 1, 4, 1, hairHi);
      const sway = Math.round(Math.sin(S.t * 8) * 1);
      rect(g, x - f * 5 - (f > 0 ? 1 : -1), hy + 1, 2, 2, '#f2c14e');
      rect(g, x - f * 6 - (f > 0 ? 1 : -1) + sway, hy + 2, 3, 5, hairDark);
      rect(g, x - f * 6 - (f > 0 ? 0 : -1) + sway, hy + 2, 2, 4, hairBase);
    } else if (hs === 'crest') {
      rect(g, x - 2, hy - 4, 4, 5, hairDark);
      rect(g, x - 1, hy - 4, 3, 4, hairBase);
      rect(g, x, hy - 5, 2, 2, hairHi);
    } else if (hs === 'bob') {
      rect(g, x - 4, hy - 1, 8, 3, hairBase);
      rect(g, x - 4, hy + 1, 2, 4, hairDark);
      rect(g, x + 2, hy + 1, 2, 4, hairDark);
      rect(g, x - 3, hy - 1, 5, 1, hairHi);
    } else if (hs === 'braided') {
      rect(g, x - 4, hy - 1, 8, 3, hairBase);
      rect(g, x - 3, hy - 1, 5, 1, hairHi);
      rect(g, x - f * 4, hy + 2, 2, 6, hairDark);
      rect(g, x - f * 4, hy + 4, 2, 1, '#f2c14e');
      rect(g, x - f * 4, hy + 7, 2, 1, '#f2c14e');
    } else if (hs === 'hood') {
      rect(g, x - 5, hy - 2, 10, 4, '#10131e');
      rect(g, x - 4, hy - 1, 8, 3, cloakBase);
      rect(g, x - 3, hy - 1, 5, 1, cloakHi);
      rect(g, x - f * 4, hy + 1, 2, 5, cloakDark);
    } else if (hs === 'mohawk') {
      rect(g, x - 1, hy - 5, 2, 6, hairDark);
      rect(g, x - 1, hy - 5, 2, 3, hairHi);
      rect(g, x - 2, hy - 2, 4, 2, hairBase);
    } else if (hs === 'dreads') {
      rect(g, x - 4, hy - 1, 8, 3, hairDark);
      rect(g, x - 5, hy + 1, 2, 6, hairBase);
      rect(g, x + 3, hy + 1, 2, 6, hairBase);
      rect(g, x - f * 3, hy + 2, 2, 5, hairDark);
      rect(g, x - 5, hy + 5, 2, 1, '#f2c14e');
      rect(g, x + 3, hy + 5, 2, 1, '#f2c14e');
    } else if (hs === 'twintails') {
      const sway = Math.round(Math.sin(S.t * 7) * 1);
      rect(g, x - 4, hy - 1, 8, 3, hairBase);
      rect(g, x - 3, hy - 1, 6, 1, hairHi);
      rect(g, x - 6 + sway, hy + 1, 2, 6, hairDark);
      rect(g, x + 4 - sway, hy + 1, 2, 6, hairDark);
      rect(g, x - 5, hy + 1, 1, 1, '#f472b6');
      rect(g, x + 4, hy + 1, 1, 1, '#f472b6');
    } else if (hs === 'swept') {
      rect(g, x - 4, hy - 2, 8, 3, hairBase);
      rect(g, x + (f > 0 ? 0 : -4), hy - 2, 4, 2, hairHi);
      rect(g, x + (f > 0 ? 2 : -4), hy, 2, 3, hairDark);
    } else if (hs === 'bandana_wrap') {
      const tailSway = Math.round(Math.sin(S.t * 8) * 1);
      rect(g, x - 4, hy - 1, 8, 3, cloakBase);
      rect(g, x - 3, hy - 1, 6, 1, cloakHi);
      rect(g, x - f * 5, hy + 1, 2, 2, cloakDark);
      rect(g, x - f * 6 + tailSway, hy + 2, 2, 3, cloakBase);
    } else if (hs === 'crowned') {
      rect(g, x - 4, hy - 1, 8, 3, hairBase);
      rect(g, x - 4, hy - 3, 8, 2, '#f2c14e');
      rect(g, x - 4, hy - 4, 2, 2, '#ffe066');
      rect(g, x - 1, hy - 5, 2, 3, '#fff6a8');
      rect(g, x + 2, hy - 4, 2, 2, '#ffe066');
    } else if (hs === 'samurai') {
      rect(g, x - 4, hy - 1, 8, 3, hairDark);
      rect(g, x - 3, hy - 2, 6, 2, hairBase);
      rect(g, x - 1, hy - 5, 3, 3, hairDark);
      rect(g, x - 2, hy - 4, 5, 1, armP.trim);
      rect(g, x - f * 2, hy - 5, 2, 2, hairHi);
    } else if (hs === 'wildmane') {
      rect(g, x - 5, hy - 2, 10, 4, hairDark);
      rect(g, x - 4, hy - 3, 8, 3, hairBase);
      rect(g, x - 3, hy - 4, 6, 2, hairHi);
      rect(g, x - 6, hy + 1, 3, 6, hairDark);
      rect(g, x + 3, hy + 1, 3, 6, hairDark);
      rect(g, x - 5, hy + 2, 2, 4, hairBase);
    } else if (hs === 'valkyrie') {
      rect(g, x - 4, hy - 2, 8, 3, hairBase);
      rect(g, x - 3, hy - 2, 6, 1, hairHi);
      rect(g, x - 5, hy - 3, 2, 3, '#f8fafc');
      rect(g, x + 3, hy - 3, 2, 3, '#f8fafc');
      rect(g, x - f * 4, hy + 1, 2, 7, hairDark);
      rect(g, x - f * 4, hy + 4, 2, 1, armP.trim);
    } else if (hs === 'cultist') {
      rect(g, x - 5, hy - 3, 10, 5, '#090b14');
      rect(g, x - 4, hy - 2, 8, 4, '#1e1b4b');
      rect(g, x - 2, hy - 4, 4, 3, '#312e81');
      rect(g, x - 4, hy + 1, 8, 1, armP.trim);
    } else if (hs === 'ronin') {
      // Wide-brimmed Ronin Kasa Hat with dark ink rim & metallic band
      rect(g, x - 8, hy - 1, 16, 3, '#090b14');
      rect(g, x - 7, hy, 14, 1, '#b45309');
      rect(g, x - 5, hy - 2, 10, 2, '#d97706');
      rect(g, x - 3, hy - 3, 6, 2, '#f59e0b');
      rect(g, x - 4, hy - 1, 8, 1, armP.trim);
    } else if (hs === 'flamelocks') {
      const fl = Math.floor(S.t * 14) % 2;
      rect(g, x - 4, hy - 2, 8, 3, '#ea580c');
      rect(g, x - 4, hy - 4 + fl, 2, 3, '#fb923c');
      rect(g, x - 1, hy - 5 - fl, 2, 4, '#fde047');
      rect(g, x + 2, hy - 4 + fl, 2, 3, '#fb923c');
      rect(g, x, hy - 4, 1, 2, '#ffffff');
    }
    // Circlet detail
    if (app.detail === 'circlet') {
      rect(g, x - 4, hy + 1, 8, 1, '#f2c14e');
      rect(g, x + (f > 0 ? 1 : -2), hy + 1, 2, 1, '#7fe0ff');
    }
  }

  // Racial Horns (rendered on top of hair/helm so Ashborn & Frostborn stay iconic!)
  if (race.traits.horns === 'curved') {
    rect(g, x - 5, hy - 3, 2, 3, '#2b1a20');
    rect(g, x - 6, hy - 4, 2, 2, '#ff7a3d');
    rect(g, x + 3, hy - 3, 2, 3, '#2b1a20');
    rect(g, x + 4, hy - 4, 2, 2, '#ff7a3d');
  } else if (race.traits.horns === 'frost') {
    rect(g, x - 5, hy - 3, 2, 3, '#7fe0ff');
    rect(g, x - 4, hy - 4, 1, 2, '#ffffff');
    rect(g, x + 3, hy - 3, 2, 3, '#7fe0ff');
    rect(g, x + 3, hy - 4, 1, 2, '#ffffff');
  }

  // Front Arm + Glove
  rect(g, x + f * 3, ty + 1, 3, 5, '#10131e');
  rect(g, x + f * 3 + (f > 0 ? 0 : 1), ty + 2, 2, 2, armP.base);
  rect(g, x + f * 3 + (f > 0 ? 0 : 1), ty + 4, 2, 2, glvP.hi);

  // Off-hand gear rendering (physical equipment remains on the anchored mortal body)
  if (off && !isSpectral) {
    const op = rarPalette(off);
    if (off.base === 'shield') {
      const sx = x - f * 7 - (f > 0 ? 2 : -1);
      const sy = ty - 1;
      rect(g, sx - 1, sy - 1, 7, 10, '#10131e');
      rect(g, sx, sy, 5, 8, off.u === 'mirror' ? '#7fe0ff' : op.base);
      rect(g, sx + 1, sy + 1, 3, 6, off.u === 'mirror' ? '#ffffff' : op.hi);
      rect(g, sx + 2, sy + 2, 1, 4, off.u === 'mirror' ? '#d9a8ff' : op.trim);
    } else if (off.base === 'focus') {
      const fy = ty - 2 + Math.round(Math.sin(S.t * 5) * 2);
      const fx = x - f * 9;
      rect(g, fx - 1, fy - 1, 6, 7, '#10131e');
      rect(g, fx, fy, 4, 5, off.u === 'codex' ? '#7a3ec9' : op.base);
      rect(g, fx + 1, fy + 1, 2, 3, off.u === 'codex' ? '#ffe066' : '#7fe0ff');
    } else if (
      off.base === 'shortsword' ||
      off.base === 'sword' ||
      off.base === 'dagger' ||
      off.base === 'stiletto' ||
      off.base === 'kris' ||
      off.base === 'kukri' ||
      off.base === 'scimitar' ||
      off.base === 'cutlass'
    ) {
      const ox = x - f * 6;
      const isCurved = off.base === 'scimitar' || off.base === 'cutlass' || off.base === 'kukri';
      rect(g, ox - (f > 0 ? 6 : 0), ty + 3, 6, 2, op.hi);
      if (isCurved) rect(g, ox - (f > 0 ? 7 : -1), ty + 2, 3, 1, '#ffffff');
      rect(g, ox - (f > 0 ? 1 : 0), ty + 2, 2, 4, op.trim);
    } else if (off.base && off.base.startsWith('ball_')) {
      const by = ty - 2 + Math.round(Math.sin(S.t * 5.2) * 2);
      const bx = x - f * 9;
      g.fillStyle = 'rgba(155, 242, 234, 0.28)';
      g.beginPath();
      g.arc(bx + 2, by + 2, 6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = off.rar >= 4 ? '#e056fd' : '#58d4d4';
      g.beginPath();
      g.arc(bx + 2, by + 2, 3.6, 0, Math.PI * 2);
      g.fill();
      rect(g, bx + 1, by, 2, 2, '#ffffff');
    }
  }

  // Orbiting Ring / Rune aura sparks
  let highRings = 0;
  for (let ri = 1; ri <= 10; ri++) {
    if (gear['ring' + ri] && gear['ring' + ri].rar >= 3) highRings++;
  }
  if (highRings > 0) {
    const orbAng = S.t * 4.5;
    const ox = x + Math.cos(orbAng) * 9;
    const oy = y - 12 + Math.sin(orbAng) * 4;
    rect(g, ox, oy, 2, 2, highRings >= 3 ? '#ff9a47' : '#ffe066');
  }

  // Main Weapon oriented with Aim / Swing (disembodied souls leave physical weapons with their mortal body)
  if (main && !isSpectral) {
    const b = main.base;
    const u = main.u;
    const mp = rarPalette(main);
    const aimAng = P.aimAngle !== undefined ? P.aimAngle : f > 0 ? 0 : Math.PI;
    const swingOff = P.swing > 0 ? (0.16 - P.swing) * 14 * f - 0.9 * f : 0;
    const drawAng = aimAng + swingOff;
    const bladeCol =
      u === 'viper' || u === 'plague'
        ? '#8ee05a'
        : u === 'spine'
          ? '#d9a8ff'
          : u === 'tomb'
            ? '#eef0f7'
            : u === 'wave'
              ? '#7fe0ff'
              : u === 'sky'
                ? '#bdefff'
                : u === 'pyre'
                  ? '#ff7a3d'
                  : mp.hi;

    g.save();
    g.translate(Math.round(x + f * 4), Math.round(ty + 3));
    g.rotate(drawAng);

    if (b === 'shortsword' || b === 'sword' || b === 'longsword' || b === 'greatsword') {
      const len = b === 'shortsword' ? 10 : b === 'sword' ? 14 : b === 'longsword' ? 19 : 24;
      const thick = b === 'greatsword' ? 4 : 3;
      rect(g, -3, -1, 4, 2, '#6e4d32');
      rect(g, 1, -4, 2, 8, mp.trim);
      rect(g, 3, -Math.ceil(thick / 2) - 1, len + 2, thick + 2, '#10131e');
      rect(g, 3, -Math.ceil(thick / 2), len, thick, bladeCol);
      rect(g, 4, -Math.ceil(thick / 2), len - 2, 1, '#ffffff');
      if (u) rect(g, 5, 0, len - 4, 1, mp.trim);
    } else if (b === 'hammer') {
      rect(g, -3, -1, 18, 2, '#8a6a4a');
      rect(g, 12, -6, 8, 12, '#10131e');
      rect(g, 13, -5, 6, 10, u === 'world' ? '#f2c14e' : mp.base);
      rect(g, 14, -4, 4, 3, u === 'world' ? '#ffffff' : mp.hi);
    } else if (b === 'shortbow' || b === 'bow' || b === 'heavybow') {
      const bh = b === 'shortbow' ? 11 : b === 'bow' ? 15 : 18;
      const bowCol = u === 'split' ? '#dfe6ff' : u === 'siege' ? '#d99043' : mp.base;
      rect(g, 4, -Math.floor(bh / 2), 3, bh, '#10131e');
      rect(g, 5, -Math.floor(bh / 2) + 1, 2, bh - 2, bowCol);
      rect(g, 2, -Math.floor(bh / 2) + 1, 1, bh - 2, '#eef0f7');
      rect(g, 2, -1, 9, 2, u === 'pierce' ? '#ffe066' : '#cfd6eb');
    } else if (b === 'wand') {
      rect(g, 0, -1, 9, 2, '#9e6b44');
      rect(g, 8, -3, 5, 6, '#10131e');
      rect(g, 9, -2, 3, 4, u === 'spark' ? '#ffe066' : '#7fe0ff');
      rect(g, 10, -1, 1, 2, '#ffffff');
    } else if (b === 'staff') {
      rect(g, -4, -1, 20, 2, '#8a5a3c');
      rect(g, 14, -4, 6, 8, '#10131e');
      rect(g, 15, -3, 4, 6, u === 'pyre' ? '#ff7a3d' : u === 'sky' ? '#7fe0ff' : '#d9a8ff');
      rect(g, 16, -2, 2, 2, '#ffffff');
    } else if (b === 'dagger' || b === 'stiletto' || b === 'kris' || b === 'kukri') {
      const len = b === 'stiletto' ? 11 : b === 'kukri' ? 10 : 9;
      rect(g, -2, -1, 3, 2, '#3d2c28');
      rect(g, 1, -3, 2, 6, mp.trim);
      rect(g, 3, -2, len + 1, 4, '#10131e');
      rect(g, 3, -1, len, 2, bladeCol);
      rect(g, 4, -1, len - 2, 1, '#ffffff');
      if (b === 'kris') {
        rect(g, 6, -2, 2, 1, bladeCol);
        rect(g, 9, 1, 2, 1, bladeCol);
      } else if (b === 'kukri') {
        rect(g, 8, -2, 4, 2, bladeCol);
        rect(g, 10, -2, 2, 1, '#ffffff');
      }
    } else if (b === 'scimitar' || b === 'cutlass') {
      const len = b === 'cutlass' ? 15 : 14;
      rect(g, -3, -1, 4, 2, '#5c3c24');
      rect(g, 1, -4, 2, 7, mp.trim);
      if (b === 'cutlass') rect(g, -1, 2, 4, 2, '#f2c14e'); // basket guard
      rect(g, 3, -2, len, 4, '#10131e');
      rect(g, 3, -1, len - 2, 2, bladeCol);
      rect(g, 9, -3, 6, 3, bladeCol); // sweeping curved tip
      rect(g, 10, -3, 4, 1, '#ffffff');
    } else if (b === 'hand_crossbow' || b === 'heavy_crossbow' || b === 'repeater_crossbow') {
      const len = b === 'hand_crossbow' ? 10 : b === 'repeater_crossbow' ? 14 : 16;
      const limbH = b === 'hand_crossbow' ? 8 : 13;
      // Stock & rail
      rect(g, -2, -2, len + 2, 4, '#10131e');
      rect(g, -1, -1, len, 2, '#734b30');
      // Crossbow prod limbs
      rect(g, len - 5, -Math.floor(limbH / 2), 3, limbH, '#10131e');
      rect(g, len - 4, -Math.floor(limbH / 2) + 1, 2, limbH - 2, mp.base);
      // Loaded bolt + repeater magazine
      rect(g, 2, -1, len, 1, '#ffe066');
      if (b === 'repeater_crossbow') {
        rect(g, 3, -4, 5, 3, mp.trim);
      }
    } else if (b && b.startsWith('sceptre_')) {
      rect(g, -2, -1, 13, 2, '#6b5344');
      rect(g, 10, -4, 6, 8, '#10131e');
      rect(g, 11, -3, 4, 6, u === 'hollowbell' ? '#9bf2ea' : mp.trim);
      rect(g, 12, -2, 2, 4, u === 'hollowbell' ? '#c084fc' : '#9bf2ea');
      rect(g, 13, -1, 1, 1, '#ffffff');
    }
    g.restore();
  }

  // Live Player Status Visual Overlays on Hero Sprite (Poison bubbles, Bleed droplets, Fire tongues, Frost rime, Shock arcs, Wither wisps, Corrupt static)
  const pst = P.status;
  if (pst) {
    if (pst.poison?.t > 0) {
      const by = y - 16 - ((Math.floor(S.t * 12) % 8));
      rect(g, x - 5, by, 2, 2, '#4ade80');
      rect(g, x + 4, by + 4, 2, 2, '#22c55e');
    }
    if (pst.bleed?.t > 0) {
      const dy = y - 8 + (Math.floor(S.t * 10) % 6);
      rect(g, x - 3, dy, 1, 2, '#dc2626');
      rect(g, x + 3, dy - 3, 1, 2, '#991b1b');
    }
    if (pst.burn?.t > 0) {
      const fl = Math.floor(S.t * 16) % 2;
      rect(g, x - 6, y - 13 - fl, 2, 4, '#f97316');
      rect(g, x + 4, y - 15 + fl, 2, 4, '#fde047');
    }
    if (pst.chill?.t > 0 || (P.chillT || 0) > 0) {
      g.globalAlpha = 0.35;
      rect(g, x - 5, y - 18, 10, 17, '#38bdf8');
      g.globalAlpha = 1;
      rect(g, x - 4, y - 4, 2, 2, '#e0f2fe');
      rect(g, x + 3, y - 16, 2, 2, '#e0f2fe');
    }
    if (pst.shock?.t > 0 && Math.floor(S.t * 18) % 2 === 0) {
      rect(g, x - 7, y - 14, 3, 1, '#fde047');
      rect(g, x + 5, y - 10, 3, 1, '#c084fc');
    }
    if (pst.wither?.t > 0) {
      const wy = y - 14 - (Math.floor(S.t * 8) % 6);
      rect(g, x - 6, wy, 2, 2, '#7c3aed');
      rect(g, x + 5, wy + 2, 2, 2, '#c084fc');
    }
    if (pst.corrupt?.t > 0 && Math.floor(S.t * 20) % 2 === 0) {
      rect(g, x - 6, y - 15, 12, 1, '#f43f5e');
      rect(g, x - 5, y - 9, 10, 1, '#e879f9');
    }
  }
  if (isSpectral) g.restore();
}

export function drawHeroPreviewCanvas(
  canvas: HTMLCanvasElement,
  raceId: RaceId,
  clsId: string,
  appearance: HeroAppearance,
  gearOverride?: any,
  t = 0
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  // Atmospheric studio backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#131726');
  grad.addColorStop(1, '#222b44');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle floor dais
  ctx.fillStyle = '#2d3754';
  ctx.fillRect(0, h - 22, w, 22);
  ctx.fillStyle = '#475680';
  ctx.fillRect(0, h - 22, w, 3);

  const race = RACES[raceId] || RACES.human;
  if (race.traits.auraColor) {
    ctx.fillStyle = race.traits.auraColor;
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.arc(w / 2, h - 56, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const defaultGear =
    gearOverride ||
    (clsId === 'melee'
      ? { main: { base: 'sword', rar: 1 }, off: { base: 'shield', rar: 1 }, belt: { base: 'belt_vanguard', rar: 1 } }
      : clsId === 'ranger'
        ? { main: { base: 'shortbow', rar: 1 }, off: { base: 'quiver', rar: 1 }, belt: { base: 'belt_stalker', rar: 1 } }
        : clsId === 'summoner'
          ? { main: { base: 'sceptre_bone', rar: 1 }, off: { base: 'ball_glass', rar: 1 }, belt: { base: 'belt_shepherd', rar: 1 } }
          : clsId === 'thief'
            ? { main: { base: 'scimitar', rar: 1 }, off: { base: 'dagger', rar: 1 }, belt: { base: 'belt_cutthroat', rar: 1 } }
            : { main: { base: 'wand', rar: 1 }, off: { base: 'focus', rar: 1 }, belt: { base: 'belt_arcanist', rar: 1 } });

  ctx.save();
  ctx.scale(3, 3);
  drawDetailedHero(
    ctx,
    { x: Math.round(w / 6), y: Math.round((h - 20) / 3), vx: 0, vy: 0, face: 1, onGround: true, aimAngle: -0.18, walkT: 0, roll: 0, swing: 0 },
    { cls: clsId, race: raceId, appearance, gear: defaultGear, asc: null },
    { t },
    Math.round((h - 20) / 3)
  );
  ctx.restore();
}

function frect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}

function poly(g: CanvasRenderingContext2D, pts: [number, number][], fill: string, stroke?: string, lw = 0.75) {
  if (!pts.length) return;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.lineJoin = 'round';
    g.stroke();
  }
}

function ell(g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, fill: string, stroke?: string, lw = 0.75) {
  g.beginPath();
  g.ellipse(cx, cy, Math.max(0.2, rx), Math.max(0.2, ry), 0, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
}

export function drawDetailedEnemy(g: CanvasRenderingContext2D, e: any, t: number) {
  const x = e.x;
  const y = e.y;
  const w = Math.max(10, Math.round(e.w || 14));
  const h = Math.max(10, Math.round(e.h || 16));
  const f = (e.vx || 0) < -2 ? -1 : 1;
  const phase = t * 6.8 + (e.x || 0) * 0.045;
  const stride = Math.sin(phase);
  const step = stride > 0 ? 1 : -1;
  const breathe = Math.sin(t * 3.8 + (e.y || 0) * 0.05) * 0.7;
  const spr =
    e.type === 'boss'
      ? e.spr || (e.kind === 'matron' ? 'flyer' : e.kind === 'warden' ? 'shooter' : 'walker')
      : e.sprite || 'walker';
  const frozen = !!(e.st?.freeze?.t > 0);
  const winding = (e.wind || 0) > 0;
  const baseCol = frozen ? '#8ce4ff' : winding ? '#ffe57a' : e.color || '#a36b43';
  const hiCol = shadeHex(baseCol, 1.36);
  const midCol = baseCol;
  const darkCol = shadeHex(baseCol, 0.56);
  const deepCol = shadeHex(baseCol, 0.34);
  const outline = '#0d101b';
  const elem: ElementType = e.elem || 'phys';
  const elemCol = ELEM_META[elem]?.color || '#ffe066';

  // Training Dummy
  if (e.type === 'dummy') {
    poly(g, [[x - 2.5, y], [x - 2.5, y - 26], [x + 2.5, y - 26], [x + 2.5, y]], '#7a5a3a', outline, 0.9);
    frect(g, x - 9, y - 20, 18, 3, '#6e4e31');
    ell(g, x, y - 16, 7.5, 6.5, '#d8b26e', outline, 0.9);
    ell(g, x, y - 16, 4.5, 3.8, '#b58d4b');
    ell(g, x, y - 16, 2.2, 2.2, '#ff5d6c');
    ell(g, x, y - 16, 0.9, 0.9, '#ffffff');
    ell(g, x, y - 24.5, 4.2, 4.2, '#d8b26e', outline, 0.9);
    frect(g, x - 7, y - 2.5, 14, 2.5, '#543c26');
    return;
  }

  // Elemental & Cursed radiant halo behind enemy
  const hasCursedMod = (e.mods || []).some((m: string) => ENEMY_MODIFIERS[m]?.corrupted);
  if (hasCursedMod) {
    g.strokeStyle = 'rgba(255,77,121,0.82)';
    g.lineWidth = 1.25;
    g.beginPath();
    g.arc(x, y - h / 2, Math.max(w, h) * 0.72 + Math.sin(t * 9) * 1.8, 0, Math.PI * 2);
    g.stroke();
    const ox = x + Math.cos(t * 5) * (w * 0.72);
    const oy = y - h / 2 + Math.sin(t * 5) * (h * 0.52);
    ell(g, ox, oy, 1.6, 1.6, '#ff4d79');
  } else if (elem !== 'phys') {
    const grad = g.createRadialGradient(x, y - h / 2, 1.5, x, y - h / 2, Math.max(w, h) * 0.76);
    grad.addColorStop(0, elemCol + '4c');
    grad.addColorStop(1, elemCol + '00');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y - h / 2, Math.max(w, h) * 0.76, 0, Math.PI * 2);
    g.fill();
  }

  const scale = e.type === 'boss' ? 1.92 : Math.max(0.9, w / 14);
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);

  // Soft elliptical ground shadow
  ell(g, 0, -0.4, 7.2, 1.8, 'rgba(0,0,0,0.44)');

  if (spr === 'wisp') {
    // Ornate floating spirit-lantern wisp with wrought iron cage, dancing flame spirit & rune orbit
    const hover = Math.sin(t * 5.2 + (e.x || 0) * 0.1) * 2.2;
    const flick = Math.sin(t * 14) * 0.9;
    // Trailing flame tails
    poly(g, [[-3, -7 + hover], [0, -1 + hover + flick], [3, -7 + hover]], elemCol + 'cc');
    poly(g, [[-1.5, -7 + hover], [0.5, -2.5 + hover - flick], [1.8, -7 + hover]], '#ffffffaa');
    // Outer orbiting rune ring
    g.strokeStyle = elemCol + 'aa';
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(0, -13 + hover, 8.5, 2.6, Math.sin(t * 2) * 0.25, 0, Math.PI * 2);
    g.stroke();
    // Ethereal spirit flame body (teardrop)
    poly(
      g,
      [
        [0, -22.5 + hover + flick * 0.5],
        [4.5, -16 + hover],
        [5.2, -10.5 + hover],
        [0, -6.5 + hover],
        [-5.2, -10.5 + hover],
        [-4.5, -16 + hover]
      ],
      midCol,
      outline,
      0.8
    );
    ell(g, 0, -13.2 + hover, 3.3, 4.4, hiCol);
    ell(g, 0, -13.5 + hover, 1.8, 2.4, '#ffffff');
    // Wrought-iron lantern cap & filigree ribs
    poly(g, [[-4.5, -18.5 + hover], [0, -21.2 + hover], [4.5, -18.5 + hover]], '#2d344a', outline, 0.75);
    poly(g, [[-3.5, -8.5 + hover], [3.5, -8.5 + hover], [2, -6.8 + hover], [-2, -6.8 + hover]], '#2d344a', outline, 0.7);
    // Expressive glowing eye slits
    poly(g, [[f * 0.5 - 2.2, -14 + hover], [f * 0.5 - 0.5, -13.2 + hover], [f * 0.5 - 2, -12.6 + hover]], outline);
    poly(g, [[f * 0.5 + 2.2, -14 + hover], [f * 0.5 + 0.5, -13.2 + hover], [f * 0.5 + 2, -12.6 + hover]], outline);
  } else if (spr === 'shardling') {
    // Levitating fractured prism construct with orbiting crystal shards & refracting eye
    const hover = Math.sin(t * 6 + (e.x || 0) * 0.1) * 1.8;
    const rot = Math.sin(t * 4) * 1.4;
    // Orbiting glass splinters
    poly(g, [[-9.5, -11 + hover + rot], [-6.8, -14.5 + hover + rot], [-6.2, -8.5 + hover + rot]], hiCol, outline, 0.65);
    poly(g, [[9.5, -12 + hover - rot], [6.8, -15.5 + hover - rot], [6.2, -9.2 + hover - rot]], elemCol, outline, 0.65);
    // Main faceted diamond body
    poly(
      g,
      [
        [0, -21 + hover],
        [5.8, -12.5 + hover],
        [0, -4.5 + hover],
        [-5.8, -12.5 + hover]
      ],
      midCol,
      outline,
      0.85
    );
    // Specular left facet & deep right facet
    poly(g, [[0, -20 + hover], [0, -5.5 + hover], [-4.8, -12.5 + hover]], hiCol);
    poly(g, [[0, -20 + hover], [4.8, -12.5 + hover], [0, -11 + hover]], '#ffffff66');
    // Core aperture eye
    poly(g, [[0, -15 + hover], [2.4, -12.5 + hover], [0, -10 + hover], [-2.4, -12.5 + hover]], '#0d101b');
    ell(g, f * 0.4, -12.5 + hover, 1.3, 1.3, elemCol);
    ell(g, f * 0.6, -12.8 + hover, 0.55, 0.55, '#ffffff');
  } else if (spr === 'mite') {
    // Articulated chitinous crystal-scarab with 6 jointed legs, faceted shell & serrated mandibles
    const bob = Math.abs(stride) * -0.9;
    // 6 jointed legs
    g.strokeStyle = outline;
    g.lineWidth = 1.3;
    for (let i = -1; i <= 1; i++) {
      const lx = i * 3.4;
      const swing = (i % 2 === 0 ? stride : -stride) * 1.3;
      g.beginPath();
      g.moveTo(lx, -5 + bob);
      g.lineTo(lx - 2 + swing, -2.5);
      g.lineTo(lx - 1 + swing * 1.2, 0);
      g.stroke();
    }
    // Segmented armored abdomen & carapace
    ell(g, -f * 1.5, -6.8 + bob, 6.2, 3.8, darkCol, outline, 0.85);
    ell(g, -f * 0.6, -7.8 + bob, 5.2, 3.1, midCol);
    poly(g, [[-3.5, -9.5 + bob], [1.5, -10.2 + bob], [2.5, -7.2 + bob], [-3, -7.4 + bob]], hiCol);
    // Dorsal crystalline spines
    poly(g, [[-3.5, -9.5 + bob], [-1.8, -13.5 + bob], [0, -9.6 + bob]], elemCol, outline, 0.65);
    poly(g, [[0, -9.8 + bob], [1.8, -12.4 + bob], [3.2, -9.2 + bob]], '#ffffff', outline, 0.55);
    // Head & serrated pincers
    ell(g, f * 4.5, -6.2 + bob, 2.8, 2.5, deepCol, outline, 0.75);
    poly(g, [[f * 6, -5.2 + bob], [f * 9, -6.5 + bob], [f * 7.5, -4 + bob]], '#e2e8f6', outline, 0.6);
    ell(g, f * 5.2, -7 + bob, 1.0, 1.0, elemCol);
    ell(g, f * 5.5, -7.2 + bob, 0.4, 0.4, '#ffffff');
  } else if (spr === 'imp') {
    // Lithe winged cinder-demon with swept horns, bat wings, barbed tail & clawed posture
    const bob = Math.sin(phase) * 0.8;
    const flap = Math.sin(t * 14) * 3.2;
    // Barbed tail
    g.strokeStyle = darkCol;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-f * 3, -6 + bob);
    g.quadraticCurveTo(-f * 8, -4, -f * 9, -9 + bob);
    g.stroke();
    poly(g, [[-f * 9, -10.5 + bob], [-f * 11, -8.5 + bob], [-f * 8, -8 + bob]], elemCol, outline, 0.55);
    // Scalloped bat wings
    poly(g, [[-2, -12 + bob], [-10, -17 + flap], [-11, -10 + flap * 0.6], [-6, -9 + bob]], darkCol, outline, 0.75);
    poly(g, [[2, -12 + bob], [10, -17 + flap], [11, -10 + flap * 0.6], [6, -9 + bob]], darkCol, outline, 0.75);
    // Digitigrade legs
    poly(g, [[-3.5 + stride, -5], [-2 + stride, 0], [-0.5 + stride, 0], [-1.5 + stride, -5]], darkCol, outline, 0.65);
    poly(g, [[1.5 - stride, -5], [2 - stride, 0], [3.5 - stride, 0], [3 - stride, -5]], darkCol, outline, 0.65);
    // Lean horned torso
    poly(g, [[-4, -14 + bob], [4, -14 + bob], [3, -5 + bob], [-3, -5 + bob]], midCol, outline, 0.8);
    poly(g, [[-2, -12 + bob], [2, -12 + bob], [1.2, -7 + bob], [-1.2, -7 + bob]], '#ffe066');
    // Head & swept curved horns
    ell(g, f * 0.5, -16.5 + bob, 3.8, 3.3, midCol, outline, 0.8);
    poly(g, [[-2.5, -18.5 + bob], [-6, -23 + bob], [-1, -19.5 + bob]], '#f5d98a', outline, 0.65);
    poly(g, [[2.5, -18.5 + bob], [6, -23 + bob], [1, -19.5 + bob]], '#f5d98a', outline, 0.65);
    // Glowing grin & slanted eyes
    poly(g, [[f * 0.6, -17 + bob], [f * 3, -17.6 + bob], [f * 2.2, -15.8 + bob]], '#fff6a8');
    frect(g, f > 0 ? 0.8 : -2.6, -14.8 + bob, 1.8, 0.8, '#ff4d4d');
  } else if (spr === 'flyer') {
    // Articulated winged dread-wyvern / gargoyle with webbed wing ribs, horned skull & talons
    const hover = Math.sin(t * 5.6 + (e.x || 0) * 0.08) * 2.2;
    const flap = Math.sin(t * 13) * 4.5;
    // Wide scalloped wings with bone ribs
    poly(
      g,
      [
        [-2.5, -13 + hover],
        [-11.5, -20 + hover + flap],
        [-14, -13 + hover + flap * 0.7],
        [-9.5, -10 + hover + flap * 0.4],
        [-6.5, -12 + hover],
        [-4, -9 + hover]
      ],
      darkCol,
      outline,
      0.8
    );
    poly(
      g,
      [
        [2.5, -13 + hover],
        [11.5, -20 + hover + flap],
        [14, -13 + hover + flap * 0.7],
        [9.5, -10 + hover + flap * 0.4],
        [6.5, -12 + hover],
        [4, -9 + hover]
      ],
      darkCol,
      outline,
      0.8
    );
    // Wing highlight ribs
    g.strokeStyle = hiCol;
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-2.5, -13 + hover);
    g.lineTo(-11, -19.5 + hover + flap);
    g.moveTo(2.5, -13 + hover);
    g.lineTo(11, -19.5 + hover + flap);
    g.stroke();
    // Sleek armored chest & tucked talons
    poly(g, [[-4.2, -16 + hover], [4.2, -16 + hover], [2.5, -7 + hover], [-2.5, -7 + hover]], midCol, outline, 0.85);
    poly(g, [[-2.4, -15 + hover], [2.4, -15 + hover], [1.4, -10 + hover], [-1.4, -10 + hover]], hiCol);
    // Sharp hanging claws
    poly(g, [[-3, -7.5 + hover], [-4.5, -4 + hover], [-1.5, -6.5 + hover]], '#cfd6eb', outline, 0.6);
    poly(g, [[3, -7.5 + hover], [4.5, -4 + hover], [1.5, -6.5 + hover]], '#cfd6eb', outline, 0.6);
    // Horned gargoyle head
    poly(g, [[-3.5, -19 + hover], [3.5, -19 + hover], [2.8, -14.5 + hover], [0, -13.2 + hover], [-2.8, -14.5 + hover]], midCol, outline, 0.8);
    poly(g, [[-3, -18.5 + hover], [-5.2, -23 + hover], [-1.2, -19.2 + hover]], hiCol, outline, 0.65);
    poly(g, [[3, -18.5 + hover], [5.2, -23 + hover], [1.2, -19.2 + hover]], hiCol, outline, 0.65);
    // Piercing eyes
    poly(g, [[-2.2, -17 + hover], [-0.4, -16.2 + hover], [-2, -15.6 + hover]], '#ff5d6c');
    poly(g, [[2.2, -17 + hover], [0.4, -16.2 + hover], [2, -15.6 + hover]], '#ff5d6c');
  } else if (spr === 'valkyrie') {
    // Radiant winged battle-valkyrie with layered golden feathers, crested helm & crackling spear
    const hover = Math.sin(t * 5 + (e.x || 0) * 0.08) * 2;
    const flap = Math.sin(t * 11) * 3.5;
    // Layered feathered wings
    poly(g, [[-3, -16 + hover], [-13.5, -23 + hover + flap], [-14.5, -15 + hover + flap * 0.7], [-9, -11 + hover], [-3, -12 + hover]], '#f2c14e', outline, 0.75);
    poly(g, [[3, -16 + hover], [13.5, -23 + hover + flap], [14.5, -15 + hover + flap * 0.7], [9, -11 + hover], [3, -12 + hover]], '#f2c14e', outline, 0.75);
    poly(g, [[-3, -15.5 + hover], [-11, -20.5 + hover + flap], [-10, -15 + hover + flap * 0.6], [-4, -13 + hover]], '#fff6cc');
    poly(g, [[3, -15.5 + hover], [11, -20.5 + hover + flap], [10, -15 + hover + flap * 0.6], [4, -13 + hover]], '#fff6cc');
    // Armored body & battle tassets
    poly(g, [[-3.5, -17 + hover], [3.5, -17 + hover], [4.5, -6 + hover], [-4.5, -6 + hover]], midCol, outline, 0.8);
    poly(g, [[-2.5, -16.5 + hover], [2.5, -16.5 + hover], [1.8, -11 + hover], [-1.8, -11 + hover]], hiCol);
    frect(g, -1, -15 + hover, 2, 8, elemCol);
    // Crested winged helm & halo
    ell(g, 0, -20.5 + hover, 3.2, 3.2, '#e8eef7', outline, 0.75);
    poly(g, [[-3, -21 + hover], [-5.2, -24.5 + hover], [-1.5, -22.5 + hover]], '#ffe066', outline, 0.55);
    poly(g, [[3, -21 + hover], [5.2, -24.5 + hover], [1.5, -22.5 + hover]], '#ffe066', outline, 0.55);
    frect(g, f > 0 ? 0.2 : -2.2, -21 + hover, 2, 1.1, '#7fe0ff');
    // Crackling lightning lance
    g.strokeStyle = '#7fe0ff';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-f * 4, -11 + hover);
    g.lineTo(f * 11, -15 + hover);
    g.stroke();
    poly(g, [[f * 9.5, -16.5 + hover], [f * 14.5, -15.8 + hover], [f * 10, -13.2 + hover]], '#ffffff', '#7fe0ff', 0.6);
  } else if (spr === 'leaper') {
    // Feral crouched stalking beast / ghoul with arched spine, long claws & snapping jaw
    const lunge = stride * 1.4;
    const bob = Math.abs(stride) * -1.2;
    // Hind muscular haunch & leg
    poly(g, [[-f * 6, -9 + bob], [-f * 2, -10 + bob], [-f * 4 - lunge, -4], [-f * 7 - lunge, 0], [-f * 5 - lunge, 0]], darkCol, outline, 0.8);
    // Arched feral torso & dorsal bone spines
    poly(g, [[-f * 6.5, -8.5 + bob], [-f * 1, -13.5 + bob], [f * 4.8, -11 + bob], [f * 3, -6.5 + bob], [-f * 4.5, -6 + bob]], midCol, outline, 0.85);
    poly(g, [[-f * 3.5, -12 + bob], [-f * 2, -15.5 + bob], [-f * 0.5, -12.8 + bob]], hiCol, outline, 0.6);
    poly(g, [[-f * 0.5, -12.6 + bob], [f * 1.2, -15.2 + bob], [f * 2.5, -12 + bob]], hiCol, outline, 0.6);
    // Long clawed forelimb reaching forward
    poly(g, [[f * 2.5, -9.5 + bob], [f * 6.5 + lunge, -4.5], [f * 7.5 + lunge, 0], [f * 5 + lunge, 0], [f * 4 + lunge, -4.5]], midCol, outline, 0.75);
    poly(g, [[f * 6.5 + lunge, -1], [f * 9 + lunge, 0], [f * 6.5 + lunge, 0.2]], '#e8eef7');
    // Snarling feral skull head with open jaw
    poly(g, [[f * 3, -13.5 + bob], [f * 8.5, -12.2 + bob], [f * 7.8, -9.8 + bob], [f * 3.5, -9.2 + bob]], hiCol, outline, 0.75);
    poly(g, [[f * 4.5, -9.5 + bob], [f * 8.2, -8.6 + bob], [f * 6.8, -7.2 + bob], [f * 3.8, -8 + bob]], darkCol, outline, 0.65);
    ell(g, f * 5.8, -11.6 + bob, 1.1, 0.9, elemCol);
    ell(g, f * 6.1, -11.7 + bob, 0.4, 0.4, '#ffffff');
  } else if (spr === 'brute') {
    // Hulking executioner brute with spiked iron pauldron, horned iron mask & massive cleaver
    const bob = step > 0 ? -0.9 : breathe * 0.6;
    // Heavy stomping legs
    poly(g, [[-6.5 + stride, -7], [-2.5 + stride, -7], [-3 + stride, 0], [-6 + stride, 0]], deepCol, outline, 0.85);
    poly(g, [[2.5 - stride, -7], [6.5 - stride, -7], [6 - stride, 0], [3 - stride, 0]], deepCol, outline, 0.85);
    // Broad scarred muscular chest & diagonal leather harness
    poly(g, [[-8.5, -19 + bob], [8.5, -19 + bob], [6.5, -6.5 + bob], [-6.5, -6.5 + bob]], midCol, outline, 0.9);
    poly(g, [[-6.8, -18 + bob], [6.8, -18 + bob], [5, -12 + bob], [-5, -12 + bob]], hiCol);
    // Cross strap & iron buckle
    g.strokeStyle = '#2d221c';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-6.5, -18 + bob);
    g.lineTo(5.5, -7 + bob);
    g.stroke();
    frect(g, -1.5, -13.5 + bob, 3, 3, '#f2c14e');
    // Asymmetric spiked iron pauldron
    ell(g, -f * 7.8, -17.5 + bob, 3.6, 3.2, '#4e566e', outline, 0.8);
    poly(g, [[-f * 8.5, -20.2 + bob], [-f * 10.5, -23.5 + bob], [-f * 6.5, -20 + bob]], '#cfd6eb', outline, 0.6);
    // Horned iron executioner mask
    poly(g, [[-4.2, -24 + bob], [4.2, -24 + bob], [3.5, -18 + bob], [-3.5, -18 + bob]], '#383e54', outline, 0.85);
    poly(g, [[-3.5, -23.2 + bob], [-6.8, -26.5 + bob], [-2, -24 + bob]], '#cfd6eb', outline, 0.65);
    poly(g, [[3.5, -23.2 + bob], [6.8, -26.5 + bob], [2, -24 + bob]], '#cfd6eb', outline, 0.65);
    frect(g, -2.5, -21.2 + bob, 5, 1.3, '#0b0d17');
    frect(g, f > 0 ? 0 : -2, -21 + bob, 2, 0.9, elemCol);
    // Giant notched iron butcher cleaver
    const wx = f * 7.5;
    poly(g, [[wx, -21 + bob], [wx + f * 4.5, -22 + bob], [wx + f * 5.2, -8 + bob], [wx, -9 + bob]], '#aeb7d4', outline, 0.85);
    poly(g, [[wx + f * 3.2, -21.5 + bob], [wx + f * 4.8, -21.8 + bob], [wx + f * 5.2, -8.5 + bob], [wx + f * 3.5, -9 + bob]], '#ffffff');
    frect(g, wx - 1, -9 + bob, 2.2, 5, '#593b25');
  } else if (spr === 'bastion' || spr === 'colossus' || spr === 'golem' || spr === 'plaguehulk') {
    const bob = step > 0 ? -0.8 : breathe * 0.7;
    // Heavy articulated legs
    poly(g, [[-7.5 + stride * 0.6, -7.5], [-2.5 + stride * 0.6, -7.5], [-2.2 + stride * 0.6, 0], [-7.8 + stride * 0.6, 0]], darkCol, outline, 0.9);
    poly(g, [[2.5 - stride * 0.6, -7.5], [7.5 - stride * 0.6, -7.5], [7.8 - stride * 0.6, 0], [2.2 - stride * 0.6, 0]], darkCol, outline, 0.9);
    // Sculpted hexagonal/trapezoidal heavy torso (not a flat box!)
    poly(
      g,
      [
        [-10, -18.5 + bob],
        [-6, -22.2 + bob],
        [6, -22.2 + bob],
        [10, -18.5 + bob],
        [7.5, -7 + bob],
        [-7.5, -7 + bob]
      ],
      midCol,
      outline,
      0.95
    );
    poly(g, [[-8, -18.2 + bob], [-5, -21.2 + bob], [5, -21.2 + bob], [8, -18.2 + bob], [5, -14.5 + bob], [-5, -14.5 + bob]], hiCol);
    // Glowing rune furnace core
    poly(g, [[0, -16.8 + bob], [3.8, -13.5 + bob], [0, -10.2 + bob], [-3.8, -13.5 + bob]], '#0d101b', outline, 0.7);
    poly(g, [[0, -15.6 + bob], [2.6, -13.5 + bob], [0, -11.4 + bob], [-2.6, -13.5 + bob]], elemCol);
    ell(g, 0, -13.5 + bob, 1.1, 1.1, '#ffffff');
    // Massive sloped pauldrons
    poly(g, [[-12.5, -16 + bob], [-9.5, -21.5 + bob], [-6, -19.5 + bob], [-8.5, -13 + bob]], darkCol, outline, 0.85);
    poly(g, [[12.5, -16 + bob], [9.5, -21.5 + bob], [6, -19.5 + bob], [8.5, -13 + bob]], darkCol, outline, 0.85);
    // Distinct head & signature silhouette per heavy archetype
    if (spr === 'bastion') {
      // Domed siege helm + massive riveted tower shield
      ell(g, 0, -23.5 + bob, 4.4, 3.6, '#4b536b', outline, 0.85);
      frect(g, -3, -23.6 + bob, 6, 1.2, elemCol);
      const sx = f > 0 ? 5.5 : -13.5;
      poly(g, [[sx, -20.5 + bob], [sx + 8, -20.5 + bob], [sx + 8, -5 + bob], [sx + 4, -1.5 + bob], [sx, -5 + bob]], '#aeb7d4', outline, 0.9);
      poly(g, [[sx + 1.2, -19.2 + bob], [sx + 4, -19.2 + bob], [sx + 4, -3 + bob], [sx + 1.2, -5.5 + bob]], '#eef3ff');
      poly(g, [[sx + 4, -16 + bob], [sx + 6.5, -12.5 + bob], [sx + 4, -9 + bob], [sx + 1.5, -12.5 + bob]], elemCol);
    } else if (spr === 'colossus') {
      // Jagged ancient monolith head + asymmetric crystalline shoulder spires
      poly(g, [[-4.5, -26 + bob], [0, -28 + bob], [4.5, -25.5 + bob], [3.5, -21 + bob], [-3.5, -21 + bob]], midCol, outline, 0.85);
      frect(g, -2.5, -24 + bob, 5, 1.2, elemCol);
      poly(g, [[-10, -20 + bob], [-12.5, -28.5 + bob], [-6.5, -22 + bob]], '#54d17a', outline, 0.7);
      poly(g, [[8, -20 + bob], [11, -27 + bob], [5.5, -21.5 + bob]], '#a8f288', outline, 0.7);
    } else if (spr === 'plaguehulk') {
      // Asymmetric hunched alchemical abomination with glowing toxic pustules & bone club
      ell(g, -3.5, -23 + bob, 4.5, 4, '#3e6e36', outline, 0.8);
      ell(g, 3.5, -22 + bob, 3.4, 3.2, midCol, outline, 0.8);
      ell(g, -4.5, -24 + bob, 1.8, 1.8, '#a8f288');
      ell(g, 5.2, -16 + bob, 2.2, 2.2, '#8ee05a', outline, 0.6);
      ell(g, -5.5, -12 + bob, 1.7, 1.7, '#c98aff', outline, 0.55);
      frect(g, 1.5, -22.5 + bob, 3, 1.2, '#ffe066');
      // Mutated bone club arm
      poly(g, [[f * 8, -14 + bob], [f * 13.5, -11 + bob], [f * 12, -3 + bob], [f * 7.5, -6 + bob]], '#594235', outline, 0.8);
    } else {
      // Forged iron golem with riveted furnace jaw & piston fists
      poly(g, [[-4.2, -26 + bob], [4.2, -26 + bob], [5, -21.5 + bob], [-5, -21.5 + bob]], '#424b66', outline, 0.85);
      frect(g, -3, -24.2 + bob, 2, 1.4, elemCol);
      frect(g, 1, -24.2 + bob, 2, 1.4, elemCol);
      poly(g, [[-13, -12 + bob], [-9.5, -12 + bob], [-9, -5 + bob], [-13.5, -5 + bob]], '#525d7d', outline, 0.8);
      poly(g, [[9.5, -12 + bob], [13, -12 + bob], [13.5, -5 + bob], [9, -5 + bob]], '#525d7d', outline, 0.8);
    }
  } else if (spr === 'shooter') {
    // Hooded Deadeye Marksman with back quiver, scarf & drawn crossbow/bow
    const bob = step > 0 ? -0.7 : breathe * 0.5;
    // Boots & legs
    poly(g, [[-3.5 + stride, -6.5], [-1.2 + stride, -6.5], [-1.5 + stride, 0], [-4 + stride, 0]], deepCol, outline, 0.75);
    poly(g, [[1.2 - stride, -6.5], [3.5 - stride, -6.5], [4 - stride, 0], [1.5 - stride, 0]], deepCol, outline, 0.75);
    // Quiver peeking behind shoulder
    poly(g, [[-f * 3, -18 + bob], [-f * 6.5, -19.5 + bob], [-f * 4.5, -11 + bob], [-f * 2, -11 + bob]], '#6e472b', outline, 0.7);
    frect(g, -f * 6, -21 + bob, 1.5, 2.5, '#ffe066');
    // Ranger tunic & fluttering scarf
    poly(g, [[-4.5, -16.5 + bob], [4.5, -16.5 + bob], [5.5, -6 + bob], [-5.5, -6 + bob]], midCol, outline, 0.8);
    poly(g, [[-4.5, -16 + bob], [-f * 9, -13.5 + bob + stride * 0.6], [-f * 7.5, -11 + bob], [-3, -13.5 + bob]], elemCol, outline, 0.6);
    // Pointed ranger hood
    poly(g, [[-4.5, -17 + bob], [-f * 6, -21.5 + bob], [0.5, -23.5 + bob], [4.5, -19.5 + bob], [3.5, -16.5 + bob]], darkCol, outline, 0.8);
    ell(g, f * 1.4, -19.2 + bob, 1.1, 0.9, elemCol);
    // Drawn bow / crossbow with glowing arrow
    g.strokeStyle = '#9e7045';
    g.lineWidth = 1.3;
    g.beginPath();
    g.arc(f * 5, -12.5 + bob, 6, f > 0 ? -1.1 : Math.PI - 1.1, f > 0 ? 1.1 : Math.PI + 1.1);
    g.stroke();
    g.strokeStyle = elemCol;
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(f * 3, -12.5 + bob);
    g.lineTo(f * 12, -12.5 + bob);
    g.stroke();
  } else if (spr === 'weaver') {
    // Levitating Arcane Weaver with 4 spectral spider-like rune tendrils & twin spell hands
    const hover = Math.sin(t * 4.8 + (e.x || 0) * 0.08) * 1.5;
    // 4 articulated spectral tendrils curving from back
    g.strokeStyle = elemCol;
    g.lineWidth = 1.2;
    for (let k = -1; k <= 1; k += 2) {
      const wave = Math.sin(t * 6 + k) * 2;
      g.beginPath();
      g.moveTo(k * 3, -15 + hover);
      g.lineTo(k * 9.5, -20 + hover + wave);
      g.lineTo(k * 12.5, -12 + hover - wave);
      g.moveTo(k * 3, -12 + hover);
      g.lineTo(k * 9, -11 + hover - wave);
      g.lineTo(k * 11, -4 + hover + wave);
      g.stroke();
    }
    // Floating tapered silk mantle
    poly(g, [[-4.5, -17 + hover], [4.5, -17 + hover], [6, -4 + hover], [0, -1.5 + hover], [-6, -4 + hover]], darkCol, outline, 0.85);
    poly(g, [[-2.5, -16 + hover], [2.5, -16 + hover], [1.5, -5 + hover], [-1.5, -5 + hover]], elemCol);
    // Veiled crescent mask head
    poly(g, [[0, -24.5 + hover], [4.2, -19.5 + hover], [0, -16.5 + hover], [-4.2, -19.5 + hover]], hiCol, outline, 0.8);
    ell(g, f * 1.2, -19.6 + hover, 1.1, 1.1, '#ffffff');
    // Glowing spell hands
    ell(g, f * 6.5, -12 + hover, 2, 2, elemCol);
    ell(g, f * 6.5, -12 + hover, 0.9, 0.9, '#ffffff');
  } else if (spr === 'pyro' || spr === 'necro' || spr === 'storm' || spr === 'frost' || spr === 'arcmage' || spr === 'cryolancer') {
    // Distinct Elemental Casters & Spell-Knights (tailored silhouette per element!)
    const bob = step > 0 ? -0.7 : breathe * 0.6;
    const orbBob = Math.sin(t * 7) * 1.4;
    // Layered flaring robe with pointed hem
    poly(g, [[-5.5, -16.5 + bob], [5.5, -16.5 + bob], [7.8, -1.2 + bob], [3, -2.8 + bob], [0, -0.8 + bob], [-3, -2.8 + bob], [-7.8, -1.2 + bob]], darkCol, outline, 0.85);
    poly(g, [[-4.2, -16 + bob], [4.2, -16 + bob], [5.5, -3 + bob], [-5.5, -3 + bob]], midCol);
    poly(g, [[-1.6, -15.5 + bob], [1.6, -15.5 + bob], [2.2, -3.5 + bob], [-2.2, -3.5 + bob]], elemCol);
    // Broad ornate collar / shoulder mantle
    poly(g, [[-7.5, -16 + bob], [-4, -19 + bob], [4, -19 + bob], [7.5, -16 + bob], [5, -13 + bob], [-5, -13 + bob]], hiCol, outline, 0.75);

    if (spr === 'necro') {
      // Horned skull visage & bone rib collar
      ell(g, 0, -21 + bob, 3.8, 3.8, '#e8e4d5', outline, 0.8);
      poly(g, [[-3.2, -23 + bob], [-6, -27 + bob], [-1.5, -24 + bob]], '#d6cfba', outline, 0.6);
      poly(g, [[3.2, -23 + bob], [6, -27 + bob], [1.5, -24 + bob]], '#d6cfba', outline, 0.6);
      ell(g, -1.3, -21 + bob, 0.9, 1.1, '#0d101b');
      ell(g, 1.3, -21 + bob, 0.9, 1.1, '#0d101b');
      ell(g, f * 1.3, -21 + bob, 0.5, 0.5, elemCol);
    } else if (spr === 'frost' || spr === 'cryolancer') {
      // Jagged crystalline ice crown & hooded helm
      poly(g, [[-4.5, -18 + bob], [0, -24.5 + bob], [4.5, -18 + bob]], midCol, outline, 0.8);
      poly(g, [[-4, -22 + bob], [-5.5, -27.5 + bob], [-1.5, -23 + bob]], '#9be8ff', outline, 0.6);
      poly(g, [[0, -23.5 + bob], [0, -29 + bob], [2, -23.5 + bob]], '#ffffff', outline, 0.55);
      poly(g, [[4, -22 + bob], [5.5, -27.5 + bob], [1.5, -23 + bob]], '#9be8ff', outline, 0.6);
      frect(g, -2.2, -20.5 + bob, 4.4, 1.2, '#7fe0ff');
    } else if (spr === 'pyro') {
      // Flaming iron brazier cowl
      poly(g, [[-4.2, -18 + bob], [-5, -23 + bob], [5, -23 + bob], [4.2, -18 + bob]], '#2b1b1d', outline, 0.8);
      poly(g, [[-3.5, -23 + bob], [0, -28.5 + bob + orbBob * 0.6], [3.5, -23 + bob]], '#ff7a3d', outline, 0.6);
      poly(g, [[-1.8, -23 + bob], [0, -26.2 + bob], [1.8, -23 + bob]], '#ffe066');
      ell(g, f * 1.4, -20.2 + bob, 1, 1, '#ffe066');
    } else {
      // Storm / Arcmage pointed wizard hat / levitating arc crown
      poly(g, [[-5.5, -20 + bob], [0, -27.5 + bob], [5.5, -20 + bob]], midCol, outline, 0.8);
      g.strokeStyle = elemCol;
      g.lineWidth = 0.9;
      g.beginPath();
      g.arc(0, -23.5 + bob + orbBob * 0.4, 5.2, Math.PI, Math.PI * 2);
      g.stroke();
      ell(g, f * 1.4, -19.2 + bob, 1.1, 1.1, elemCol);
    }

    // Signature staff / cryolance
    const sx = f * 7.2;
    g.strokeStyle = spr === 'cryolancer' ? '#9be8ff' : '#7a5233';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(sx, -1 + bob);
    g.lineTo(sx, -22 + bob);
    g.stroke();
    if (spr === 'cryolancer') {
      poly(g, [[sx - 2.2, -21 + bob], [sx, -29 + bob], [sx + 2.2, -21 + bob]], '#bdefff', outline, 0.65);
    } else {
      ell(g, sx, -24 + bob + orbBob, 3.2, 3.2, elemCol, outline, 0.65);
      ell(g, sx - 0.6, -24.8 + bob + orbBob, 1.3, 1.3, '#ffffff');
    }
  } else if (spr === 'reaper' || spr === 'stalker') {
    const hover = spr === 'reaper' ? Math.sin(t * 4.5 + (e.x || 0) * 0.08) * 1.6 : step > 0 ? -0.7 : 0;
    if (spr === 'reaper') {
      // Spectral hooded wraith with tattered drifting shroud & massive crescent scythe
      poly(g, [[-5, -18 + hover], [5, -18 + hover], [7.5, -3 + hover], [3.5, -6 + hover], [0, -1 + hover], [-3.5, -6 + hover], [-7.5, -3 + hover]], '#181b2b', outline, 0.85);
      poly(g, [[-3.5, -17 + hover], [3.5, -17 + hover], [4.5, -6 + hover], [-4.5, -6 + hover]], darkCol);
      // Pointed death cowl & hollow eye glow
      poly(g, [[-4.8, -17 + hover], [0, -25.5 + hover], [4.8, -17 + hover]], '#121524', outline, 0.85);
      ell(g, f * 1.2, -20.2 + hover, 1.2, 0.9, elemCol);
      ell(g, f * 1.5, -20.2 + hover, 0.45, 0.45, '#ffffff');
      // Towering crescent scythe
      g.strokeStyle = '#aeb7d4';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(f * 5.5, -2 + hover);
      g.lineTo(f * 7.5, -23.5 + hover);
      g.stroke();
      poly(g, [[f * 7.5, -24 + hover], [f * 0.5, -26.5 + hover], [-f * 5.5, -21 + hover], [f * 1, -22.8 + hover], [f * 7.2, -21.2 + hover]], elemCol, outline, 0.75);
      poly(g, [[f * 6.5, -23.5 + hover], [f * 0.5, -25.6 + hover], [-f * 3.8, -21.8 + hover]], '#ffffff99');
    } else {
      // Agile Shadow Stalker assassin with fluttering scarf & twin curved daggers
      poly(g, [[-3.5 + stride, -6.5], [-1.2 + stride, -6.5], [-2 + stride, 0], [-4.2 + stride, 0]], '#161926', outline, 0.75);
      poly(g, [[1.2 - stride, -6.5], [3.5 - stride, -6.5], [4.2 - stride, 0], [2 - stride, 0]], '#161926', outline, 0.75);
      // Fluttering assassin scarf
      poly(g, [[-f * 2, -16 + hover], [-f * 11, -18 + hover + stride], [-f * 9.5, -14 + hover + stride], [-f * 2, -13 + hover]], elemCol, outline, 0.65);
      // Sleek leaning armored torso
      poly(g, [[-4.2, -16.5 + hover], [4.8, -16.5 + hover], [3.5, -6 + hover], [-3.5, -6 + hover]], darkCol, outline, 0.8);
      // Horned shadow cowl
      poly(g, [[-3.8, -16.5 + hover], [0.5, -23 + hover], [4.5, -18.5 + hover], [3.2, -16 + hover]], midCol, outline, 0.8);
      ell(g, f * 1.8, -19 + hover, 1.1, 0.85, elemCol);
      // Twin glowing curved daggers
      poly(g, [[f * 4.5, -12 + hover], [f * 11, -15 + hover], [f * 8.5, -10.5 + hover]], '#e8eef7', outline, 0.65);
      poly(g, [[-f * 4, -10 + hover], [-f * 9.5, -8 + hover], [-f * 6.5, -12 + hover]], elemCol, outline, 0.65);
    }
  } else if (spr === 'sentinel') {
    // Tall Plumed Polearm Sentinel with lamellar armor, cape & halberd
    const bob = step > 0 ? -0.7 : breathe * 0.5;
    // Flowing rear banner cape
    poly(g, [[-f * 3, -17 + bob], [-f * 8.5, -4 + bob], [-f * 3.5, -3 + bob], [-f * 1, -15 + bob]], darkCol, outline, 0.75);
    // Greaves
    poly(g, [[-4.2 + stride * 0.8, -7], [-1.5 + stride * 0.8, -7], [-1.8 + stride * 0.8, 0], [-4.5 + stride * 0.8, 0]], '#3c445c', outline, 0.8);
    poly(g, [[1.5 - stride * 0.8, -7], [4.2 - stride * 0.8, -7], [4.5 - stride * 0.8, 0], [1.8 - stride * 0.8, 0]], '#3c445c', outline, 0.8);
    // Sculpted breastplate & lamellar tassets
    poly(g, [[-6, -18 + bob], [6, -18 + bob], [5, -6.5 + bob], [-5, -6.5 + bob]], midCol, outline, 0.85);
    poly(g, [[-4.5, -17.2 + bob], [4.5, -17.2 + bob], [3.5, -12 + bob], [-3.5, -12 + bob]], hiCol);
    frect(g, -1, -16 + bob, 2, 8, elemCol);
    // Plumed greathelm
    poly(g, [[-3.8, -23.5 + bob], [3.8, -23.5 + bob], [3.4, -18 + bob], [-3.4, -18 + bob]], hiCol, outline, 0.85);
    poly(g, [[-1, -24 + bob], [-f * 5.5, -28 + bob], [2, -26.5 + bob], [1.5, -23.5 + bob]], elemCol, outline, 0.65);
    frect(g, -2.5, -21 + bob, 5, 1.3, '#0b0d17');
    frect(g, f > 0 ? 0.2 : -2, -20.8 + bob, 1.8, 0.9, '#ffffff');
    // Tall ornate halberd
    const wx = f * 7.2;
    g.strokeStyle = '#9aa4c2';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(wx, 0);
    g.lineTo(wx, -26 + bob);
    g.stroke();
    poly(g, [[wx, -25 + bob], [wx + f * 5.2, -23 + bob], [wx + f * 4.2, -16.5 + bob], [wx, -19 + bob]], '#e2e9fa', outline, 0.7);
    poly(g, [[wx - 1.2, -25 + bob], [wx, -30 + bob], [wx + 1.2, -25 + bob]], '#ffffff', outline, 0.55);
  } else {
    // Detailed Armored Hollow Raider / Cured Knight (walker default) with cloak, cuirass, horned helm & falchion
    const bob = step > 0 ? -0.8 : breathe * 0.5;
    // Tattered traveler cape
    poly(g, [[-f * 2.5, -16 + bob], [-f * 7.5, -5 + bob + stride * 0.5], [-f * 3, -4 + bob], [-f * 1, -14 + bob]], deepCol, outline, 0.7);
    // Articulated armored boots
    poly(g, [[-4.2 + stride, -6.5], [-1.5 + stride, -6.5], [-1.8 + stride, 0], [-4.5 + stride, 0]], darkCol, outline, 0.8);
    poly(g, [[1.5 - stride, -6.5], [4.2 - stride, -6.5], [4.5 - stride, 0], [1.8 - stride, 0]], darkCol, outline, 0.8);
    // Tapered cuirass & pauldrons
    poly(g, [[-5.8, -16.5 + bob], [5.8, -16.5 + bob], [4.2, -6 + bob], [-4.2, -6 + bob]], midCol, outline, 0.85);
    poly(g, [[-4.5, -15.8 + bob], [4.5, -15.8 + bob], [3, -11.5 + bob], [-3, -11.5 + bob]], hiCol);
    frect(g, -4.5, -8 + bob, 9, 1.8, '#2b2421');
    frect(g, -1, -8.2 + bob, 2, 2.2, '#f2c14e');
    // Pauldron caps
    ell(g, -5.8, -15.2 + bob, 2.4, 2.1, hiCol, outline, 0.7);
    ell(g, 5.8, -15.2 + bob, 2.4, 2.1, hiCol, outline, 0.7);
    // Horned / crested visored helmet
    poly(g, [[-3.8, -22 + bob], [0, -24 + bob], [3.8, -22 + bob], [3.2, -16.8 + bob], [-3.2, -16.8 + bob]], midCol, outline, 0.85);
    poly(g, [[-3.2, -21.5 + bob], [-5.5, -24.5 + bob], [-1.8, -22.5 + bob]], hiCol, outline, 0.6);
    poly(g, [[3.2, -21.5 + bob], [5.5, -24.5 + bob], [1.8, -22.5 + bob]], hiCol, outline, 0.6);
    frect(g, -2.5, -19.5 + bob, 5, 1.5, '#0b0d17');
    ell(g, f * 1.1, -18.8 + bob, 0.9, 0.8, '#ff5d6c');
    ell(g, f * 1.3, -18.9 + bob, 0.35, 0.35, '#ffffff');
    // Curved steel falchion sword
    const wx = f * 6.5;
    poly(g, [[wx, -10 + bob], [wx + f * 1.8, -21 + bob], [wx + f * 3.8, -22.5 + bob], [wx + f * 2.5, -9.5 + bob]], '#cfd6eb', outline, 0.75);
    frect(g, wx - 1.5, -10 + bob, 4.5, 1.5, '#f2c14e');
  }

  // Boss Royal Crown / Aura Emblem & Rare/Elite Radiant Crest
  if (e.type === 'boss') {
    poly(g, [[-5, -27 + breathe], [-4, -31 + breathe], [-1.8, -28.5 + breathe], [0, -32.5 + breathe], [1.8, -28.5 + breathe], [4, -31 + breathe], [5, -27 + breathe]], '#ffe066', outline, 0.7);
    g.strokeStyle = elemCol + '99';
    g.lineWidth = 0.85;
    g.beginPath();
    g.arc(0, -14 + breathe, 14.5 + Math.sin(t * 6) * 1.3, 0, Math.PI * 2);
    g.stroke();
  } else if ((e.mods || []).length >= 2) {
    const orbX = Math.cos(t * 4.5) * 6.2;
    const orbY = -25 + Math.sin(t * 4.5) * 1.5;
    poly(g, [[orbX, orbY - 2], [orbX + 1.8, orbY], [orbX, orbY + 2], [orbX - 1.8, orbY]], '#ffe066', outline, 0.55);
  }

  // Crisp glowing windup telegraph ring & spark when enemy is about to strike
  if (winding) {
    const pulse = 0.55 + Math.sin(t * 28) * 0.4;
    g.strokeStyle = `rgba(255, 224, 102, ${pulse.toFixed(2)})`;
    g.lineWidth = 1.1;
    g.beginPath();
    g.arc(f * 5, -13, 6 + pulse * 3, 0, Math.PI * 2);
    g.stroke();
    ell(g, f * 5, -13, 1.4, 1.4, '#ffffff');
  }

  // Terraria/Calamity-grade crisp specular gleam & elemental rim sparks on all enemies
  if (elem !== 'phys' && !frozen) {
    const spAng = t * 3.8 + (e.x || 0) * 0.09;
    const spX = Math.cos(spAng) * 7.8;
    const spY = -12 + Math.sin(spAng * 1.3) * 5.2;
    frect(g, spX - 0.8, spY - 0.8, 1.8, 1.8, elemCol);
    frect(g, spX - 0.3, spY - 0.3, 0.8, 0.8, '#ffffff');
  }

  // Brief white hit-flash silhouette rim when struck
  if (e.hitAt !== undefined && t - e.hitAt < 0.07) {
    ell(g, 0, -12, 8, 11, 'rgba(255,255,255,0.38)');
  }

  g.restore();
}

/* ============================================================================
   BESPOKE SUPER-DETAILED PINNACLE BOSS FIGURES
   ============================================================================ */

export function drawPinnacleBoss(g: CanvasRenderingContext2D, e: any, t: number) {
  const cx = Math.round(e.x);
  const cy = Math.round(e.y);
  const f = e.vx < -4 ? -1 : e.vx > 4 ? 1 : e.face || -1;
  const hitFlash = e.hitAt !== undefined && t - e.hitAt < 0.09;
  const phase = e.phase || 1;
  const wind = e.wind > 0;
  const bob = Math.sin(t * 3.2) * 2.4;
  const pulse = 0.5 + 0.5 * Math.sin(t * 6.5);

  g.save();
  g.translate(cx, cy);

  // Ground shadow & phase aura ring
  g.fillStyle = 'rgba(0,0,0,0.5)';
  g.beginPath();
  g.ellipse(0, 1, e.w * 0.72, 6, 0, 0, Math.PI * 2);
  g.fill();

  const auraCol =
    e.pinnacleBossId === 'pinnacle_vaelor'
      ? '#ff6b3d'
      : e.pinnacleBossId === 'pinnacle_nyxara'
        ? '#7fe0ff'
        : e.pinnacleBossId === 'pinnacle_malakor'
          ? '#e056fd'
          : '#ffe066';

  g.strokeStyle = auraCol;
  g.lineWidth = phase >= 3 ? 2.6 : phase >= 2 ? 1.8 : 1.2;
  g.globalAlpha = 0.35 + pulse * 0.35;
  g.beginPath();
  g.ellipse(0, -2, e.w * 0.85 + pulse * 5, 7 + pulse * 2, 0, 0, Math.PI * 2);
  g.stroke();
  if (phase >= 2) {
    g.beginPath();
    g.arc(0, -e.h * 0.52, e.w * 0.95 + pulse * 6, 0, Math.PI * 2);
    g.stroke();
  }
  g.globalAlpha = 1;

  const id = e.pinnacleBossId;

  if (id === 'pinnacle_vaelor') {
    // VAELOR, ASHEN SOVEREIGN — Towering molten obsidian titan with ember crown, flowing cinder mantle & solar greatsword
    const sway = Math.sin(t * 4) * 1.5;
    // Flowing tattered flame cape behind body
    for (let k = 0; k < 5; k++) {
      const fx2 = -f * (8 + k * 3.5);
      const fy2 = -42 + k * 5 + Math.sin(t * 7 + k) * 3;
      rect(g, fx2 - 3, fy2, 7, 16, k % 2 === 0 ? '#6e1919' : '#a82c1e');
      rect(g, fx2 - 2, fy2 + 12, 5, 5, '#ff7a3d');
      rect(g, fx2 - 1, fy2 + 15, 3, 2, '#ffe066');
    }
    // Armored obsidian greaves & molten knee-plates
    rect(g, -13, -18, 9, 18, '#15121a');
    rect(g, 4, -18, 9, 18, '#15121a');
    rect(g, -12, -17, 7, 15, hitFlash ? '#fff' : '#2d2638');
    rect(g, 5, -17, 7, 15, hitFlash ? '#fff' : '#2d2638');
    rect(g, -11, -12, 5, 3, '#ff6b3d');
    rect(g, 6, -12, 5, 3, '#ff6b3d');
    rect(g, -10, -11, 3, 1, '#ffe066');
    rect(g, 7, -11, 3, 1, '#ffe066');

    // Massive chest cuirass with glowing magma furnace ribs
    rect(g, -16, -42 + sway, 32, 26, '#100d14');
    rect(g, -15, -41 + sway, 30, 24, hitFlash ? '#fff' : '#2c2233');
    rect(g, -13, -40 + sway, 26, 20, hitFlash ? '#ffe066' : '#402e45');
    // Furnace core ribs
    for (let r = 0; r < 3; r++) {
      rect(g, -8, -36 + r * 5 + sway, 16, 2, '#ff6b3d');
      rect(g, -5, -36 + r * 5 + sway, 10, 1, '#fff3a8');
    }
    rect(g, -3, -38 + sway, 6, 14, '#ff7a3d');
    rect(g, -2, -36 + sway, 4, 10, '#ffe066');

    // Towering spiked Pauldrons (shoulders)
    rect(g, -22, -45 + sway, 10, 13, '#100d14');
    rect(g, 12, -45 + sway, 10, 13, '#100d14');
    rect(g, -21, -44 + sway, 8, 11, hitFlash ? '#fff' : '#573647');
    rect(g, 13, -44 + sway, 8, 11, hitFlash ? '#fff' : '#573647');
    rect(g, -23, -48 + sway, 4, 5, '#ff7a3d');
    rect(g, 19, -48 + sway, 4, 5, '#ff7a3d');
    rect(g, -19, -43 + sway, 4, 2, '#ffe066');
    rect(g, 15, -43 + sway, 4, 2, '#ffe066');

    // Horned Sovereign Helm & Floating Solar Crown
    rect(g, -8, -54 + sway, 16, 13, '#100d14');
    rect(g, -7, -53 + sway, 14, 11, hitFlash ? '#fff' : '#3d2c40');
    rect(g, -12, -57 + sway, 5, 5, '#c44a21');
    rect(g, 7, -57 + sway, 5, 5, '#c44a21');
    rect(g, -13, -60 + sway, 3, 4, '#ffe066');
    rect(g, 10, -60 + sway, 3, 4, '#ffe066');
    // Visor slit & blazing eyes
    rect(g, -5, -49 + sway, 10, 3, '#120a10');
    rect(g, f > 0 ? -1 : -4, -49 + sway, 3, 2, '#ffe066');
    rect(g, f > 0 ? 3 : 0, -49 + sway, 2, 2, '#ff6b3d');
    // Levitating ember crown above helm
    const crY = -63 + Math.sin(t * 5.5) * 2;
    rect(g, -7, crY, 14, 2, '#ff7a3d');
    rect(g, -6, crY - 4, 2, 4, '#ffe066');
    rect(g, -1, crY - 6, 2, 6, '#fff');
    rect(g, 4, crY - 4, 2, 4, '#ffe066');

    // Colossal Solar Greatsword (Sunreaver)
    const swLift = wind ? -14 : Math.sin(t * 4.5) * 2;
    const swX = f > 0 ? 15 : -23;
    rect(g, swX, -62 + swLift, 8, 52, '#140c10');
    rect(g, swX + 1, -60 + swLift, 6, 46, hitFlash ? '#fff' : '#ff6b3d');
    rect(g, swX + 2, -58 + swLift, 4, 42, '#ffe066');
    rect(g, swX + 3, -56 + swLift, 2, 36, '#ffffff');
    // Ornate crossguard
    rect(g, swX - 4, -18 + swLift, 16, 4, '#f2c14e');
    rect(g, swX + 2, -14 + swLift, 4, 9, '#5e2a1d');
  } else if (id === 'pinnacle_nyxara') {
    // NYXARA, RIFT WEAVER — Winged Celestial Glacial-Void Seraph with orbiting prism crystals & Rift Longbow
    const hover = -10 + bob * 1.4;
    // Shimmering Crystalline Crescent Wings (multi-feather fan)
    const flap = Math.sin(t * 5.2) * 5;
    for (let side of [-1, 1]) {
      for (let w = 0; w < 4; w++) {
        const wx = side * (11 + w * 6);
        const wy = -38 + hover + w * 4 + (w % 2 === 0 ? flap * 0.5 : -flap * 0.3);
        rect(g, wx - 2, wy, 5, 16 - w * 2, w % 2 === 0 ? '#3f7fb8' : '#7fe0ff');
        rect(g, wx - 1, wy + 2, 3, 11 - w * 2, w === 0 ? '#ffffff' : '#c084fc');
      }
    }
    // Orbiting Ice/Void Rift Shards
    for (let o = 0; o < 4; o++) {
      const ang = t * 2.4 + (o * Math.PI) / 2;
      const ox = Math.cos(ang) * 26;
      const oy = -28 + hover + Math.sin(ang) * 10;
      rect(g, ox - 2, oy - 4, 4, 8, o % 2 === 0 ? '#7fe0ff' : '#c084fc');
      rect(g, ox - 1, oy - 2, 2, 4, '#ffffff');
    }
    // Flowing Starless Gown / Armored Corset
    rect(g, -9, -18 + hover, 18, 22, '#14172b');
    rect(g, -7, -17 + hover, 14, 19, hitFlash ? '#fff' : '#252d52');
    rect(g, -4, -15 + hover, 8, 16, '#4b3b82');
    rect(g, -2, -13 + hover, 4, 13, '#7fe0ff');

    // Upper silver-glacial breastplate
    rect(g, -10, -37 + hover, 20, 20, '#101322');
    rect(g, -9, -36 + hover, 18, 18, hitFlash ? '#fff' : '#3a4b7a');
    rect(g, -6, -34 + hover, 12, 12, '#7fe0ff');
    rect(g, -3, -32 + hover, 6, 8, '#e3f8ff');
    rect(g, -1, -30 + hover, 2, 4, '#c084fc');

    // Veiled Valkyrie Crown & Glowing Astral Visor
    rect(g, -7, -50 + hover, 14, 13, '#101322');
    rect(g, -6, -49 + hover, 12, 11, hitFlash ? '#fff' : '#29355c');
    rect(g, -9, -54 + hover, 4, 7, '#7fe0ff');
    rect(g, 5, -54 + hover, 4, 7, '#7fe0ff');
    rect(g, -2, -56 + hover, 4, 7, '#c084fc');
    rect(g, -1, -55 + hover, 2, 4, '#ffffff');
    rect(g, f > 0 ? -1 : -4, -44 + hover, 5, 2, '#ffffff');

    // Giant Glowing Rift Longbow (Eclipsefeather)
    const bx = f > 0 ? 12 : -18;
    g.strokeStyle = wind ? '#ffe066' : '#7fe0ff';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(bx + (f > 0 ? -4 : 10), -28 + hover, 18, f > 0 ? -1.1 : Math.PI - 1.1, f > 0 ? 1.1 : Math.PI + 1.1);
    g.stroke();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(bx + (f > 0 ? 4 : 2), -44 + hover);
    g.lineTo(bx + (f > 0 ? 4 : 2), -12 + hover);
    g.stroke();
    if (wind) {
      rect(g, bx + (f > 0 ? 0 : -14), -30 + hover, 16, 4, '#c084fc');
      rect(g, bx + (f > 0 ? 2 : -12), -29 + hover, 12, 2, '#ffffff');
    }
  } else if (id === 'pinnacle_malakor') {
    // MALAKOR, ENTROPY HERALD — Eldritch Levitating Arch-Reaper with 4 articulated rune tendrils, void vortex & Chaos Scythe
    const hover = -9 + bob * 1.5;
    // Swirling Chaos Vortex beneath robes
    g.strokeStyle = '#e056fd';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, -3, 20 + pulse * 6, 5, 0, 0, Math.PI * 2);
    g.stroke();

    // 4 Articulated Shadow-Chaos Tendrils waving from back
    for (let k = 0; k < 4; k++) {
      const side = k < 2 ? -1 : 1;
      const tier = k % 2;
      const wave = Math.sin(t * 4.8 + k * 1.6) * 6;
      const tx = side * (16 + tier * 8) + wave * 0.5;
      const ty = -44 + tier * 14 + hover + wave;
      g.strokeStyle = '#2d1247';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(side * 6, -34 + hover);
      g.quadraticCurveTo(side * 16, ty - 6, tx, ty);
      g.stroke();
      g.strokeStyle = k % 2 === 0 ? '#e056fd' : '#7fe0ff';
      g.lineWidth = 1.8;
      g.stroke();
      rect(g, tx - 2, ty - 2, 4, 4, '#ffffff');
    }

    // Tattered Eldritch Shroud & Ribcage Lantern Core
    rect(g, -13, -40 + hover, 26, 36, '#0d0817');
    rect(g, -11, -39 + hover, 22, 33, hitFlash ? '#fff' : '#24123b');
    rect(g, -8, -36 + hover, 16, 24, '#391b5e');
    // Glowing Entropy Singularity inside chest
    g.fillStyle = '#e056fd';
    g.beginPath();
    g.arc(0, -26 + hover, 5.5 + pulse * 1.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#12081f';
    g.beginPath();
    g.arc(0, -26 + hover, 3, 0, Math.PI * 2);
    g.fill();
    rect(g, -1, -27 + hover, 2, 2, '#7fe0ff');

    // Cracked Void-Skull Hood & Rotating Entropy Halo
    const hAng = t * 2.2;
    g.strokeStyle = '#e056fd';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, -48 + hover, 13, hAng, hAng + Math.PI * 1.45);
    g.stroke();
    rect(g, -8, -54 + hover, 16, 14, '#0d0817');
    rect(g, -7, -53 + hover, 14, 12, hitFlash ? '#fff' : '#311a4f');
    rect(g, -5, -50 + hover, 10, 8, '#d9d4eb'); // skull visage
    rect(g, -4, -48 + hover, 3, 3, '#10061a');
    rect(g, 1, -48 + hover, 3, 3, '#10061a');
    rect(g, -3, -47 + hover, 1, 2, '#e056fd');
    rect(g, 2, -47 + hover, 1, 2, '#7fe0ff');

    // Reality-Tearing Chaos Scythe-Staff (Catalyst of Unmaking)
    const sx = f > 0 ? 14 : -18;
    rect(g, sx, -60 + hover, 4, 58, '#1b112b');
    rect(g, sx + 1, -58 + hover, 2, 54, '#c084fc');
    // Crescent void-chaos blade
    rect(g, sx + (f > 0 ? -10 : -4), -62 + hover, 18, 6, '#e056fd');
    rect(g, sx + (f > 0 ? -12 : -2), -60 + hover, 16, 3, '#ffffff');
    g.fillStyle = wind ? '#ffe066' : '#7fe0ff';
    g.beginPath();
    g.arc(sx + 2, -57 + hover, 4.5 + pulse * 1.2, 0, Math.PI * 2);
    g.fill();
  } else if (id === 'pinnacle_vexarion') {
    // VEXARION, SHEPHERD OF THE HOLLOW — Towering Bell-Mantled Necrolord with Rib-Wings, Spirit Chains & Hollowbell Sceptre
    const hover = -10 + bob * 1.4;
    // Ethereal teal-violet spirit circle below
    g.strokeStyle = '#9bf2ea';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, -2, 22 + pulse * 5, 5, 0, 0, Math.PI * 2);
    g.stroke();

    // Rib-Wing Spirit Mantle behind shoulders
    for (let side of [-1, 1]) {
      for (let r = 0; r < 4; r++) {
        const rx = side * (12 + r * 5);
        const ry = -44 + hover + r * 6 + Math.sin(t * 4 + r) * 2;
        rect(g, rx - 2, ry, 5, 11 - r, '#1a2033');
        rect(g, rx - 1, ry + 1, 3, 9 - r, r % 2 === 0 ? '#9bf2ea' : '#c084fc');
      }
    }
    // Orbiting Spirit Wisps
    for (let w = 0; w < 5; w++) {
      const ang = t * 2.1 + (w * Math.PI * 2) / 5;
      const wx = Math.cos(ang) * 26;
      const wy = -30 + hover + Math.sin(ang) * 11;
      g.fillStyle = w % 2 === 0 ? '#9bf2ea' : '#c084fc';
      g.beginPath();
      g.arc(wx, wy, 3, 0, Math.PI * 2);
      g.fill();
      rect(g, wx - 1, wy - 1, 2, 2, '#ffffff');
    }

    // Ossuary Shepherd Robes
    rect(g, -12, -40 + hover, 24, 38, '#0c101c');
    rect(g, -10, -39 + hover, 20, 35, hitFlash ? '#fff' : '#1b2738');
    rect(g, -6, -37 + hover, 12, 28, '#2d3f59');
    // Glowing Lantern-Ribcage Core
    rect(g, -4, -33 + hover, 8, 12, '#0e1320');
    rect(g, -3, -32 + hover, 6, 10, '#9bf2ea');
    rect(g, -1, -30 + hover, 2, 6, '#ffffff');

    // Bell-Shaped Horned Mitre & Skull Mask
    rect(g, -8, -54 + hover, 16, 15, '#0c101c');
    rect(g, -7, -53 + hover, 14, 13, hitFlash ? '#fff' : '#314561');
    rect(g, -5, -49 + hover, 10, 8, '#dce8f5');
    rect(g, -4, -47 + hover, 3, 3, '#101522');
    rect(g, 1, -47 + hover, 3, 3, '#101522');
    rect(g, -3, -46 + hover, 2, 2, '#9bf2ea');
    rect(g, 2, -46 + hover, 2, 2, '#c084fc');
    rect(g, -2, -60 + hover, 4, 7, '#9bf2ea');

    // Giant Hollowbell Shepherd Sceptre
    const sx = f > 0 ? 14 : -18;
    rect(g, sx, -56 + hover, 4, 54, '#2a3347');
    rect(g, sx + 1, -54 + hover, 2, 50, '#9bf2ea');
    // Tolling Bell Lantern hung from crook
    const bx = sx + (f > 0 ? 6 : -8);
    rect(g, bx - 4, -54 + hover, 10, 11, '#101522');
    rect(g, bx - 3, -53 + hover, 8, 9, wind ? '#ffe066' : '#c084fc');
    rect(g, bx - 1, -46 + hover, 4, 4, '#9bf2ea');
  } else {
    // AURELIUS, THE CHRONARCH — Grand Brass-Gold Clockwork Archmage with rotating gear-halo, astrolabe & twin temporal sabers
    const hover = -6 + bob;
    // Giant Rotating Golden Gear-Halo behind shoulders
    g.save();
    g.translate(0, -38 + hover);
    g.rotate(t * (wind ? 3.8 : 1.2));
    g.strokeStyle = '#f2c14e';
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(0, 0, 21, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#7fe0ff';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(0, 0, 15, 0, Math.PI * 2);
    g.stroke();
    for (let tooth = 0; tooth < 12; tooth++) {
      const a = (tooth * Math.PI * 2) / 12;
      rect(g, Math.cos(a) * 21 - 2, Math.sin(a) * 21 - 2, 4, 4, tooth % 3 === 0 ? '#ffffff' : '#ffe066');
    }
    // Clock hands spinning on halo
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -13);
    g.moveTo(0, 0);
    g.lineTo(9, 4);
    g.stroke();
    g.restore();

    // Regal Navy & Gold Clockwork Robes + Armored Legs
    rect(g, -11, -18 + hover, 22, 22, '#101629');
    rect(g, -9, -17 + hover, 18, 20, hitFlash ? '#fff' : '#24345c');
    rect(g, -3, -17 + hover, 6, 20, '#d4a63a');
    rect(g, -1, -17 + hover, 2, 20, '#ffe066');

    // Brass-Trimmed Torso & Shoulder Mantle
    rect(g, -13, -39 + hover, 26, 22, '#101629');
    rect(g, -12, -38 + hover, 24, 20, hitFlash ? '#fff' : '#2f4578');
    rect(g, -10, -37 + hover, 20, 16, '#425d9e');
    // Glowing Sundial Core
    g.fillStyle = '#ffe066';
    g.beginPath();
    g.arc(0, -30 + hover, 4.5, 0, Math.PI * 2);
    g.fill();
    rect(g, -1, -33 + hover, 2, 6, '#1b2030');

    // Golden Masked Crown
    rect(g, -7, -52 + hover, 14, 13, '#101629');
    rect(g, -6, -51 + hover, 12, 11, hitFlash ? '#fff' : '#d4a63a');
    rect(g, -5, -50 + hover, 10, 9, '#ffe066');
    rect(g, -4, -47 + hover, 3, 2, '#7fe0ff');
    rect(g, 1, -47 + hover, 3, 2, '#7fe0ff');
    rect(g, -2, -57 + hover, 4, 6, '#ffe066');
    rect(g, -1, -56 + hover, 2, 4, '#ffffff');

    // Twin Temporal Lightning Sabers (Tempus Fang)
    const swingOff = wind ? -10 : Math.sin(t * 6) * 3;
    rect(g, 13, -46 + hover + swingOff, 4, 30, '#ffe066');
    rect(g, 14, -44 + hover + swingOff, 2, 26, '#ffffff');
    rect(g, -17, -42 + hover - swingOff, 4, 28, '#7fe0ff');
    rect(g, -16, -40 + hover - swingOff, 2, 24, '#ffffff');
  }

  // Calamity-grade Orbiting Phase Runes & Radiant Specular Core Particles on Pinnacle Bosses
  const orbCount = phase >= 3 ? 6 : phase >= 2 ? 4 : 2;
  for (let oi = 0; oi < orbCount; oi++) {
    const oAng = t * (1.8 + phase * 0.55) + (oi * Math.PI * 2) / orbCount;
    const orx = Math.cos(oAng) * (e.w * 0.92);
    const ory = -e.h * 0.54 + Math.sin(oAng) * 14;
    rect(g, orx - 2, ory - 2, 5, 5, '#090b14');
    rect(g, orx - 1, ory - 1, 3, 3, auraCol);
    rect(g, orx, ory, 1, 1, '#ffffff');
  }

  // Telegraph Windup Warning Flare
  if (wind) {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2;
    g.globalAlpha = 0.55 + pulse * 0.4;
    g.beginPath();
    g.arc(0, -e.h * 0.65, 16 + pulse * 10, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  }

  g.restore();
}

/* ============================================================================
   BESPOKE NAMED HUB NPC SPRITES (6 UNLOCKABLE NAMED CHARACTERS)
   ============================================================================ */
export function drawNamedNpc(
  g: CanvasRenderingContext2D,
  npcId: string,
  x: number,
  y: number,
  t: number
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const bob = Math.round(Math.sin(t * 2.6 + rx * 0.05));
  // Ground shadow
  g.fillStyle = 'rgba(0,0,0,0.42)';
  g.fillRect(rx - 9, ry - 1, 18, 3);

  if (npcId === 'blacksmith') {
    // IRONJAW TORVALD — Broad-shouldered brass-jawed Forge Master with glowing tongs & anvil sparks
    rect(g, rx - 8, ry - 17, 16, 17, '#141722');
    rect(g, rx - 7, ry - 16, 14, 15, '#593326'); // leather forge apron
    rect(g, rx - 5, ry - 15, 10, 10, '#8f472e');
    rect(g, rx - 8, ry - 25 + bob, 16, 10, '#141722');
    rect(g, rx - 7, ry - 24 + bob, 14, 8, '#d49d78'); // broad chest & arms
    rect(g, rx - 5, ry - 32 + bob, 10, 8, '#141722');
    rect(g, rx - 4, ry - 31 + bob, 8, 6, '#e0ae8a');
    rect(g, rx - 4, ry - 27 + bob, 8, 3, '#b8c2d9'); // iron prosthetic jaw!
    rect(g, rx - 5, ry - 33 + bob, 10, 3, '#7a3520'); // soot-streaked bandana
    rect(g, rx - 2, ry - 29 + bob, 2, 1, '#ff9a47');
    rect(g, rx + 1, ry - 29 + bob, 2, 1, '#ff9a47');
    // Glowing Forge Hammer resting on shoulder
    const swing = Math.round(Math.sin(t * 3.8) * 1.5);
    rect(g, rx + 7, ry - 29 + swing, 2, 16, '#8a6244');
    rect(g, rx + 5, ry - 33 + swing, 7, 5, '#cfd6eb');
    rect(g, rx + 6, ry - 32 + swing, 5, 2, '#ff7a3d');
  } else if (npcId === 'scribe') {
    // LYRA OF THE PRISM — Floating sapphire crystal orb, high-collared ink robes & glowing quill
    rect(g, rx - 7, ry - 18, 14, 18, '#111424');
    rect(g, rx - 6, ry - 17, 12, 16, '#2a376e');
    rect(g, rx - 2, ry - 17, 4, 16, '#7fe0ff');
    rect(g, rx - 7, ry - 25 + bob, 14, 9, '#394b96');
    rect(g, rx - 4, ry - 32 + bob, 8, 7, '#ebd4c5');
    rect(g, rx - 5, ry - 34 + bob, 10, 3, '#c8d8ff'); // silver hair
    rect(g, rx - 5, ry - 31 + bob, 2, 6, '#a8bde8');
    rect(g, rx - 2, ry - 29 + bob, 2, 1, '#7fe0ff');
    rect(g, rx + 1, ry - 29 + bob, 2, 1, '#7fe0ff');
    // Orbiting Prism Crystal
    const py = ry - 26 + Math.round(Math.sin(t * 4.2) * 3);
    rect(g, rx + 10, py - 3, 5, 6, '#7fe0ff');
    rect(g, rx + 11, py - 2, 3, 4, '#ffffff');
    rect(g, rx - 11, ry - 20 + bob, 4, 7, '#5c3b85'); // floating codex
  } else if (npcId === 'apothecary') {
    // APOTHECARY VEX — Tall copper-goggled alchemist with bubbling emerald glass pack
    rect(g, rx - 10, ry - 26 + bob, 5, 13, '#101b1a');
    rect(g, rx - 9, ry - 25 + bob, 3, 11, '#54d17a'); // glowing vial tank
    rect(g, rx - 6, ry - 18, 12, 18, '#141f1c');
    rect(g, rx - 5, ry - 17, 10, 16, '#285943');
    rect(g, rx - 5, ry - 25 + bob, 10, 8, '#367558');
    rect(g, rx - 4, ry - 32 + bob, 8, 7, '#c7d4c0');
    rect(g, rx - 5, ry - 34 + bob, 10, 3, '#6e4e34'); // wide alchemist brim
    rect(g, rx - 4, ry - 30 + bob, 3, 2, '#ffe066'); // copper goggles
    rect(g, rx + 1, ry - 30 + bob, 3, 2, '#54d17a');
    // Held bubbling flask
    const fy = ry - 19 + bob;
    rect(g, rx + 6, fy, 4, 6, '#ff5d6c');
    rect(g, rx + 7, fy - 2 - (Math.floor(t * 5) % 4), 2, 2, '#8ee05a');
  } else if (npcId === 'cartographer') {
    // ORIN STAR-CHART — Brass astrolabe back-ring, navy voyager cloak & spyglass
    // Rotating brass ring behind head
    g.strokeStyle = '#f2c14e';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(rx, ry - 26 + bob, 9, t, t + Math.PI * 1.4);
    g.stroke();
    rect(g, rx - 7, ry - 18, 14, 18, '#101624');
    rect(g, rx - 6, ry - 17, 12, 16, '#1f365c');
    rect(g, rx - 6, ry - 24 + bob, 12, 8, '#2d5082');
    rect(g, rx - 4, ry - 31 + bob, 8, 7, '#e2b898');
    rect(g, rx - 6, ry - 33 + bob, 12, 3, '#1a2742'); // tricorn hat
    rect(g, rx - 4, ry - 35 + bob, 8, 2, '#f2c14e');
    rect(g, rx + 6, ry - 22 + bob, 6, 2, '#f2c14e'); // brass spyglass
  } else if (npcId === 'classmaster') {
    // WARDEN KAELEN — Silver-plated Discipline Master with crimson mantle & twin practice blades
    rect(g, rx - 8, ry - 24 + bob, 16, 17, '#591828'); // crimson cape
    rect(g, rx - 6, ry - 18, 12, 18, '#151926');
    rect(g, rx - 5, ry - 17, 10, 16, '#626f8c');
    rect(g, rx - 6, ry - 25 + bob, 12, 9, '#8896b5');
    rect(g, rx - 2, ry - 24 + bob, 4, 7, '#f2c14e');
    rect(g, rx - 4, ry - 32 + bob, 8, 7, '#d8b498');
    rect(g, rx - 4, ry - 33 + bob, 8, 2, '#eef0f7'); // white veteran hair
    rect(g, rx - 4, ry - 26 + bob, 8, 2, '#eef0f7'); // trimmed beard
    rect(g, rx + 7, ry - 30 + bob, 2, 18, '#eef0f7'); // planted greatsword
    rect(g, rx + 5, ry - 18 + bob, 6, 2, '#f2c14e');
  } else if (npcId === 'spirit_broker') {
    // MAREN, SPIRIT BROKER — Levitating veiled medium with glowing paper talismans & censer smoke
    const hover = Math.round(Math.sin(t * 3.4) * 3) - 4;
    const grad = g.createRadialGradient(rx, ry - 20 + hover, 2, rx, ry - 20 + hover, 18);
    grad.addColorStop(0, 'rgba(155, 242, 234, 0.35)');
    grad.addColorStop(1, 'rgba(155, 242, 234, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(rx, ry - 20 + hover, 18, 0, Math.PI * 2);
    g.fill();
    rect(g, rx - 7, ry - 19 + hover, 14, 17, '#121a28');
    rect(g, rx - 6, ry - 18 + hover, 12, 15, '#25445c');
    rect(g, rx - 3, ry - 18 + hover, 6, 14, '#9bf2ea');
    rect(g, rx - 5, ry - 32 + hover, 10, 14, '#1b2e42');
    rect(g, rx - 4, ry - 30 + hover, 8, 6, '#d9f2f7'); // pale porcelain mask
    rect(g, rx - 3, ry - 28 + hover, 2, 2, '#9bf2ea');
    rect(g, rx + 1, ry - 28 + hover, 2, 2, '#c084fc');
    // Orbiting Paper Soul Seals
    const s1y = ry - 22 + hover + Math.round(Math.sin(t * 5) * 3);
    rect(g, rx - 12, s1y, 3, 6, '#ffe89e');
    rect(g, rx - 11, s1y + 1, 1, 4, '#ff5d6c');
    rect(g, rx + 9, ry - 26 + hover - Math.round(Math.sin(t * 5) * 3), 3, 6, '#ffe89e');
  }
}

/* ============================================================================
   SUMMONER PASSIVE MINION SPRITES (6 ARCHETYPES)
   ============================================================================ */
export function drawMinion(g: CanvasRenderingContext2D, m: any, t: number) {
  const x = Math.round(m.x);
  const y = Math.round(m.y);
  const f = (m.face || 1) >= 0 ? 1 : -1;
  const seed = Number(m.seed) || 0;
  const bob = Math.round(Math.sin(t * 7 + seed) * 1.4);
  const stride = Math.round(Math.sin(t * 11 + seed) * 2);
  const id = m.archId || 'skel_vanguard';
  const auraCol = m.ownerColor || '#7fe0ff';

  // Ground alliance shadow / co-op owner ring
  g.save();
  g.fillStyle = m.ownerColor ? `${m.ownerColor}44` : 'rgba(127, 224, 255, 0.24)';
  g.beginPath();
  g.ellipse(x, y - 1, 8, 2.4, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  if (id === 'skel_vanguard') {
    // Bone Vanguard Knight: armored ribcage, horned skull helm, tattered banner cloak, kite shield & soul halberd
    rect(g, x - f * 6, y - 13 + bob, 4, 10, '#2a3754');
    rect(g, x - f * 5, y - 12 + bob, 2, 8, '#4e699c');
    // Legs
    rect(g, x - 3 + stride, y - 5, 2, 5, '#cfd8e8');
    rect(g, x + 1 - stride, y - 5, 2, 5, '#9ea8bd');
    // Armored ribcage torso
    rect(g, x - 5, y - 14 + bob, 10, 10, '#10131e');
    rect(g, x - 4, y - 13 + bob, 8, 8, '#48526e');
    rect(g, x - 3, y - 12 + bob, 6, 1, '#e8eef8');
    rect(g, x - 3, y - 10 + bob, 6, 1, '#e8eef8');
    rect(g, x - 2, y - 8 + bob, 4, 2, '#7fe0ff'); // glowing rib core
    // Horned skull helm
    rect(g, x - 4, y - 20 + bob, 8, 7, '#10131e');
    rect(g, x - 3, y - 19 + bob, 6, 5, '#eef3fc');
    rect(g, x - 5, y - 21 + bob, 2, 3, '#cbd5e1');
    rect(g, x + 3, y - 21 + bob, 2, 3, '#cbd5e1');
    rect(g, x + (f > 0 ? 0 : -2), y - 17 + bob, 2, 2, '#5eead4');
    rect(g, x + (f > 0 ? 1 : -2), y - 17 + bob, 1, 1, '#ffffff');
    // Tower shield on off-side
    const shX = x - f * 6 - (f > 0 ? 1 : 2);
    rect(g, shX, y - 14 + bob, 4, 9, '#10131e');
    rect(g, shX + 1, y - 13 + bob, 2, 7, '#7c8db5');
    rect(g, shX + 1, y - 11 + bob, 2, 2, auraCol);
    // Soul Halberd
    rect(g, x + f * 5, y - 21 + bob, 2, 18, '#6e5240');
    rect(g, x + f * 4, y - 23 + bob, f * 5, 5, '#10131e');
    rect(g, x + f * 4, y - 22 + bob, f * 4, 3, '#9bf2ea');
    rect(g, x + f * 5, y - 22 + bob, f * 2, 1, '#ffffff');
  } else if (id === 'glass_wraith') {
    // Prismatic Glass Wraith: floating crystalline shards, hooded spectral cowl, orbiting prism halo
    const hover = -6 + Math.round(Math.sin(t * 5.2 + seed) * 2.2);
    const orbX = x + Math.round(Math.cos(t * 4.5 + seed) * 8);
    const orbY = y - 12 + hover + Math.round(Math.sin(t * 4.5 + seed) * 3);
    // Spectral wispy tail
    rect(g, x - 3, y - 5 + hover, 6, 4, 'rgba(127, 224, 255, 0.35)');
    rect(g, x - 2 + Math.round(Math.sin(t * 8) * 1.5), y - 2 + hover, 4, 3, 'rgba(196, 181, 253, 0.35)');
    // Faceted crystal robe
    rect(g, x - 6, y - 16 + hover, 12, 12, '#1d3557');
    rect(g, x - 5, y - 15 + hover, 10, 10, '#67e8f9');
    rect(g, x - 4, y - 14 + hover, 5, 8, '#cffafe');
    rect(g, x + 1, y - 14 + hover, 4, 8, '#a5b4fc');
    // Hooded crystal crown & glowing eyes
    rect(g, x - 4, y - 21 + hover, 8, 6, '#1d3557');
    rect(g, x - 3, y - 20 + hover, 6, 4, '#ecfeff');
    rect(g, x - 1, y - 23 + hover, 2, 3, '#f0abfc');
    rect(g, x - 2, y - 18 + hover, 2, 2, '#1e3a8a');
    rect(g, x + 1, y - 18 + hover, 2, 2, '#1e3a8a');
    rect(g, x - 1, y - 18 + hover, 1, 1, '#ffffff');
    rect(g, x + 2, y - 18 + hover, 1, 1, '#ffffff');
    // Orbiting prismatic shard
    rect(g, orbX - 1, orbY - 2, 3, 4, '#ffffff');
    rect(g, orbX, orbY - 1, 1, 2, '#e879f9');
  } else if (id === 'ink_sentinel') {
    // Eldritch Ink Sentinel: floating calligraphy monolith with unblinking eye, brass astrolabe rings & ink tendrils
    const hover = -4 + Math.round(Math.sin(t * 4.2 + seed) * 1.8);
    // Writhing ink tendrils below
    for (let i = -2; i <= 2; i++) {
      const sway = Math.round(Math.sin(t * 7 + i * 1.4 + seed) * 1.8);
      rect(g, x + i * 2 + sway, y - 6 + hover, 2, 6, i % 2 === 0 ? '#1b102e' : '#581c87');
    }
    // Monolith body & gilded arcane frame
    rect(g, x - 6, y - 20 + hover, 12, 15, '#120821');
    rect(g, x - 5, y - 19 + hover, 10, 13, '#3b1566');
    rect(g, x - 5, y - 19 + hover, 10, 1, '#f2c14e');
    rect(g, x - 5, y - 7 + hover, 10, 1, '#f2c14e');
    // Central eldritch eye
    rect(g, x - 3, y - 15 + hover, 6, 5, '#090412');
    rect(g, x - 2, y - 14 + hover, 4, 3, '#e879f9');
    rect(g, x + (f > 0 ? 0 : -1), y - 14 + hover, 2, 3, '#ffffff');
    // Aiming ink-lance emitter
    rect(g, x + f * 6, y - 14 + hover, f * 5, 3, '#120821');
    rect(g, x + f * 6, y - 13 + hover, f * 4, 1, '#f0abfc');
  } else if (id === 'tallow_golem') {
    // Tallow Furnace Golem: broad molten-wax juggernaut with iron shoulder bands, dripping wax arms & triple-flame brazier crown
    const stomp = Math.round(Math.sin(t * 6 + seed) * 1.2);
    // Heavy legs
    rect(g, x - 7, y - 6 + Math.max(0, stomp), 5, 6, '#5c3d22');
    rect(g, x + 2, y - 6 + Math.max(0, -stomp), 5, 6, '#472d18');
    // Massive torso + iron rivets
    rect(g, x - 9, y - 21 + bob, 18, 17, '#1a110a');
    rect(g, x - 8, y - 20 + bob, 16, 15, '#c98e42');
    rect(g, x - 6, y - 19 + bob, 12, 11, '#f2cc7c');
    // Iron furnace grate across chest
    rect(g, x - 5, y - 15 + bob, 10, 7, '#292226');
    rect(g, x - 4, y - 14 + bob, 8, 5, '#ff5e2b');
    rect(g, x - 2, y - 13 + bob, 4, 3, '#ffe066');
    rect(g, x - 1, y - 15 + bob, 2, 7, '#292226');
    // Huge fist gauntlets
    rect(g, x - 12, y - 16 + bob + stomp, 4, 10, '#1a110a');
    rect(g, x - 11, y - 15 + bob + stomp, 3, 8, '#e3ad5b');
    rect(g, x + 8, y - 16 + bob - stomp, 4, 10, '#1a110a');
    rect(g, x + 8, y - 15 + bob - stomp, 3, 8, '#e3ad5b');
    // Brazier crown with flickering triple candle flames
    rect(g, x - 6, y - 23 + bob, 12, 3, '#3b3338');
    const fl = Math.floor(t * 14 + seed) % 2;
    rect(g, x - 4, y - 27 + bob - fl, 2, 4 + fl, '#ff7a3d');
    rect(g, x - 1, y - 29 + bob + fl, 3, 6 - fl, '#ffe066');
    rect(g, x + 3, y - 27 + bob - fl, 2, 4 + fl, '#ff7a3d');
    rect(g, x, y - 27 + bob, 1, 3, '#ffffff');
  } else if (id === 'storm_sprite') {
    // Tempest Storm Sprite: crackling lightning fairy with animated dual energy wings & orbiting arc sparks
    const hover = -10 + Math.round(Math.sin(t * 9 + seed) * 2.5);
    const wingFlap = Math.round(Math.sin(t * 24 + seed) * 2.5);
    // Electric outer aura
    g.save();
    g.fillStyle = 'rgba(255, 224, 102, 0.22)';
    g.beginPath();
    g.arc(x, y - 10 + hover, 9, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Flapping lightning wings
    rect(g, x - 10, y - 14 + hover + wingFlap, 6, 3, '#38bdf8');
    rect(g, x - 9, y - 13 + hover + wingFlap, 4, 1, '#ffffff');
    rect(g, x + 4, y - 14 + hover + wingFlap, 6, 3, '#38bdf8');
    rect(g, x + 5, y - 13 + hover + wingFlap, 4, 1, '#ffffff');
    rect(g, x - 8, y - 9 + hover - wingFlap, 4, 2, '#7fe0ff');
    rect(g, x + 4, y - 9 + hover - wingFlap, 4, 2, '#7fe0ff');
    // Radiant core body
    rect(g, x - 4, y - 14 + hover, 8, 8, '#1e3a8a');
    rect(g, x - 3, y - 13 + hover, 6, 6, '#ffe066');
    rect(g, x - 2, y - 12 + hover, 4, 4, '#ffffff');
    rect(g, x + (f > 0 ? 0 : -2), y - 11 + hover, 2, 1, '#0284c7');
    // Orbiting storm spark
    const sx = x + Math.round(Math.cos(t * 10 + seed) * 7);
    const sy = y - 10 + hover + Math.round(Math.sin(t * 10 + seed) * 5);
    rect(g, sx, sy, 2, 2, '#ffe066');
  } else {
    // Abyssal Void Reaper: towering hooded wraith with tattered crimson-violet shroud, glowing eyes & sweeping crescent void-scythe
    const hover = -5 + Math.round(Math.sin(t * 4.5 + seed) * 2);
    // Billowing phantom shroud
    rect(g, x - 7, y - 19 + hover, 14, 17, '#0d0517');
    rect(g, x - 6, y - 18 + hover, 12, 15, '#3b1263');
    rect(g, x - 4, y - 17 + hover, 8, 12, '#581c87');
    // Tattered cloak hem
    rect(g, x - 6, y - 3 + hover, 3, 3, '#1c0933');
    rect(g, x - 1, y - 2 + hover, 3, 3, '#3b1263');
    rect(g, x + 3, y - 3 + hover, 3, 3, '#1c0933');
    // Hooded abyssal cowl & twin glowing slits
    rect(g, x - 5, y - 24 + hover, 10, 7, '#0d0517');
    rect(g, x - 4, y - 23 + hover, 8, 5, '#1f0838');
    rect(g, x - 2, y - 21 + hover, 2, 2, '#f43f5e');
    rect(g, x + 1, y - 21 + hover, 2, 2, '#f43f5e');
    rect(g, x - 1, y - 21 + hover, 1, 1, '#ffffff');
    // Rib-chain amulet
    rect(g, x - 3, y - 14 + hover, 6, 1, '#e879f9');
    rect(g, x - 1, y - 13 + hover, 2, 3, '#9bf2ea');
    // Sweeping Crescent Void Scythe
    const scX = x + f * 6;
    rect(g, scX, y - 26 + hover, 2, 23, '#c084fc');
    rect(g, scX - f * 1, y - 27 + hover, f * 9, 4, '#0d0517');
    rect(g, scX, y - 26 + hover, f * 8, 2, '#5eead4');
    rect(g, scX + f * 6, y - 24 + hover, f * 3, 4, '#9bf2ea');
    rect(g, scX + f * 1, y - 26 + hover, f * 6, 1, '#ffffff');
  }
}


