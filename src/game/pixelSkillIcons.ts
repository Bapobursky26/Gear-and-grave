/* eslint-disable @typescript-eslint/no-explicit-any */
/* ============================================================================
   BESPOKE 24x24 PIXEL-ART SKILL ICON ENGINE
   Every active skill receives a unique, richly shaded icon with distinctive
   silhouette, element ramp, specular glint, and crisp #090b14 outline.
   Renders both full-size crisp SVG (menus/tooltips) and fast cached mini
   canvas sprites (HUD skill bar).
   ============================================================================ */
import { PixelCanvas, makeRamp, getCachedSprite } from './pixelSpriteEngine';

type IconPainter = (pc: PixelCanvas, col: string) => void;

// Distinct background aura glow tint per element / skill family
function paintBackdrop(pc: PixelCanvas, c1: string, c2: string) {
  const r1 = makeRamp(c1);
  const r2 = makeRamp(c2);
  // Layered dark obsidian recess + soft diagonal vignette + subtle center bloom
  for (let y = 1; y < 23; y++) {
    for (let x = 1; x < 23; x++) {
      const dx = x - 11.5;
      const dy = y - 11.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 6) {
        pc.px(x, y, dist < 3 ? r1.mid : r1.dark);
      } else if (dist < 9.5) {
        pc.px(x, y, r2.dark);
      } else {
        pc.px(x, y, r2.deep);
      }
    }
  }
  // Subtle diagonal glass highlight in upper-left corner
  pc.line(2, 2, 7, 2, 'rgba(255,255,255,0.16)', 1);
  pc.line(2, 2, 2, 7, 'rgba(255,255,255,0.12)', 1);
}

/* ---------- Reusable crisp silhouette motifs ---------- */
function motifSwordArc(pc: PixelCanvas, bladeCol: string, arcCol: string, double = false, angle: 'up' | 'down' | 'spin' = 'down') {
  const bl = makeRamp(bladeCol);
  const ar = makeRamp(arcCol);
  if (angle === 'spin') {
    for (let i = 0; i < 18; i++) {
      const a = i * 0.34;
      const rx = Math.round(12 + Math.cos(a) * 8);
      const ry = Math.round(12 + Math.sin(a) * 6.5);
      pc.px(rx, ry, i % 3 === 0 ? '#ffffff' : ar.light);
      if (i > 4) pc.px(Math.round(12 + Math.cos(a - 0.15) * 6.5), Math.round(12 + Math.sin(a - 0.15) * 5.2), ar.mid);
    }
    pc.line(4, 17, 19, 6, bl.light, 2);
    pc.line(5, 16, 18, 7, '#ffffff', 1);
    pc.line(18, 17, 6, 7, ar.mid, 1);
  } else if (angle === 'up') {
    pc.line(4, 18, 18, 4, bl.mid, 2);
    pc.line(5, 17, 19, 4, '#ffffff', 1);
    pc.line(7, 19, 20, 9, ar.light, 2);
    if (double) pc.line(10, 21, 21, 13, ar.glint, 1);
    pc.px(19, 4, '#ffffff');
  } else {
    pc.line(4, 6, 19, 17, ar.mid, 2);
    pc.line(7, 4, 20, 14, ar.glint, 1);
    pc.line(6, 18, 18, 6, bl.light, 2);
    pc.line(7, 17, 17, 7, '#ffffff', 1);
    if (double) pc.line(3, 12, 16, 20, ar.light, 1);
    pc.line(5, 14, 10, 19, '#f2c14e', 2);
  }
}

function motifBowShot(pc: PixelCanvas, bowCol: string, arrowCol: string, count: number, rain = false) {
  const bw = makeRamp(bowCol);
  const ar = makeRamp(arrowCol);
  if (rain) {
    for (let i = 0; i < Math.min(5, count); i++) {
      const sx = 4 + i * 4;
      const sy = 2 + (i % 2) * 3;
      pc.line(sx, sy, sx + 2, sy + 13, ar.light, 1);
      pc.px(sx + 2, sy + 14, '#ffffff');
      pc.px(sx - 1, sy, bw.light);
    }
    pc.hline(4, 19, 16, ar.mid);
    return;
  }
  // Curved bow limbs
  pc.line(7, 3, 4, 12, bw.light, 2);
  pc.line(4, 12, 7, 21, bw.mid, 2);
  pc.vline(8, 4, 16, '#e2e8f0');
  if (count <= 1) {
    pc.line(4, 12, 20, 12, ar.light, 2);
    pc.shadedPoly([[16, 8], [22, 12], [16, 16]], ar);
    pc.px(21, 12, '#ffffff');
  } else if (count <= 3) {
    pc.line(6, 12, 20, 6, ar.light, 1);
    pc.line(5, 12, 22, 12, '#ffffff', 2);
    pc.line(6, 12, 20, 18, ar.light, 1);
    pc.px(21, 12, '#ffffff');
  } else {
    for (let i = -2; i <= 2; i++) {
      pc.line(6, 12, 21, 12 + i * 4, i === 0 ? '#ffffff' : ar.light, 1);
      pc.px(21, 12 + i * 4, ar.glint);
    }
  }
}

function motifCrossbow(pc: PixelCanvas, bodyCol: string, boltCol: string, glow = false) {
  const bd = makeRamp(bodyCol);
  const bt = makeRamp(boltCol);
  pc.line(4, 19, 15, 8, bd.mid, 3);
  pc.line(8, 4, 15, 8, '#cbd5e1', 2);
  pc.line(15, 8, 20, 15, '#94a3b8', 2);
  pc.line(8, 4, 20, 15, '#e2e8f0', 1);
  pc.line(9, 15, 21, 3, bt.light, 2);
  pc.px(21, 3, '#ffffff');
  if (glow) pc.sparkle(19, 5, '#ffffff', bt.glint);
}

function motifGunblade(pc: PixelCanvas, bladeCol: string, fireCol: string, gunForm = false) {
  const bl = makeRamp(bladeCol);
  const fr = makeRamp(fireCol);
  pc.shadedPoly([[2, 20], [7, 14], [10, 17], [5, 22]], makeRamp('#d97706'));
  pc.shadedRect(7, 11, 6, 5, makeRamp('#b45309'));
  pc.circle(10, 13, 2, fr.glint);
  if (gunForm) {
    pc.shadedPoly([[11, 9], [20, 2], [22, 5], [13, 12]], makeRamp('#475569'));
    pc.sparkle(21, 3, '#ffffff', fr.glint);
    pc.line(18, 5, 23, 2, '#fef08a', 1);
  } else {
    pc.shadedPoly([[11, 11], [21, 3], [22, 7], [13, 15]], bl);
    pc.line(12, 12, 21, 5, '#ffffff', 1);
    pc.sparkle(19, 6, '#ffffff', fr.light);
  }
}

function motifNova(pc: PixelCanvas, coreCol: string, ringCol: string, spikes = 8) {
  const cr = makeRamp(coreCol);
  const rg = makeRamp(ringCol);
  for (let i = 0; i < spikes; i++) {
    const a = (Math.PI * 2 * i) / spikes;
    const x2 = Math.round(12 + Math.cos(a) * 10);
    const y2 = Math.round(12 + Math.sin(a) * 10);
    pc.line(12, 12, x2, y2, i % 2 === 0 ? rg.light : rg.mid, 1);
    pc.px(x2, y2, '#ffffff');
  }
  pc.shadedEllipse(12, 12, 6, 6, rg);
  pc.shadedEllipse(12, 12, 3.5, 3.5, cr);
  pc.sparkle(12, 12, '#ffffff', cr.glint);
}

function motifOrb(pc: PixelCanvas, outerCol: string, coreCol: string, swirl = false) {
  const o = makeRamp(outerCol);
  const c = makeRamp(coreCol);
  pc.shadedEllipse(12, 12, 7.5, 7.5, o);
  pc.shadedEllipse(12, 12, 4.5, 4.5, c);
  if (swirl) {
    pc.line(5, 8, 19, 16, o.glint, 1);
    pc.line(16, 4, 8, 20, '#ffffff', 1);
  }
  pc.px(9, 9, '#ffffff');
  pc.px(10, 8, '#ffffff');
}

function motifBolt(pc: PixelCanvas, mainCol: string, accentCol: string, chain = false) {
  const m = makeRamp(mainCol);
  pc.line(14, 2, 7, 11, m.light, 2);
  pc.line(7, 11, 16, 11, '#ffffff', 2);
  pc.line(16, 11, 9, 21, m.light, 2);
  pc.px(14, 2, '#ffffff');
  pc.px(9, 21, accentCol);
  if (chain) {
    pc.line(3, 6, 7, 11, accentCol, 1);
    pc.line(16, 11, 21, 16, accentCol, 1);
  }
}

function motifComet(pc: PixelCanvas, headCol: string, tailCol: string) {
  const hd = makeRamp(headCol);
  const tl = makeRamp(tailCol);
  pc.line(19, 3, 9, 13, tl.dark, 4);
  pc.line(18, 4, 10, 12, tl.light, 2);
  pc.shadedEllipse(9, 15, 5.5, 5.5, hd);
  pc.shadedEllipse(9, 15, 3, 3, makeRamp('#ffffff'));
  pc.px(20, 2, tl.glint);
  pc.px(15, 3, '#ffffff');
}

function motifShield(pc: PixelCanvas, bodyCol: string, trimCol: string, shock = false) {
  const b = makeRamp(bodyCol);
  const t = makeRamp(trimCol);
  pc.shadedPoly([[5, 4], [19, 4], [19, 12], [12, 20], [5, 12]], b);
  pc.vline(12, 6, 12, t.light);
  pc.hline(7, 10, 10, t.light);
  pc.circle(12, 10, 2, '#ffffff');
  if (shock) {
    pc.line(2, 17, 7, 21, t.glint, 1);
    pc.line(22, 17, 17, 21, t.glint, 1);
    pc.line(3, 6, 1, 12, t.light, 1);
    pc.line(21, 6, 23, 12, t.light, 1);
  }
}

function motifSkull(pc: PixelCanvas, boneCol: string, eyeCol: string, crown = false) {
  const b = makeRamp(boneCol);
  pc.shadedEllipse(12, 11, 6.5, 6, b);
  pc.shadedRect(8, 15, 8, 4, b);
  pc.rect(8, 10, 3, 3, '#090b14');
  pc.rect(13, 10, 3, 3, '#090b14');
  pc.px(9, 11, eyeCol);
  pc.px(14, 11, eyeCol);
  pc.px(10, 18, '#090b14');
  pc.px(12, 18, '#090b14');
  pc.px(14, 18, '#090b14');
  if (crown) {
    pc.line(6, 5, 9, 2, '#ffe066', 1);
    pc.line(12, 5, 12, 1, '#ffe066', 1);
    pc.line(18, 5, 15, 2, '#ffe066', 1);
  }
}

function motifSlam(pc: PixelCanvas, rockCol: string, glowCol: string) {
  const rk = makeRamp(rockCol);
  const gl = makeRamp(glowCol);
  pc.shadedPoly([[2, 19], [6, 13], [9, 18]], rk);
  pc.shadedPoly([[9, 19], [12, 7], [15, 19]], rk);
  pc.shadedPoly([[15, 19], [19, 12], [22, 19]], rk);
  pc.hline(2, 19, 20, gl.glint);
  pc.line(12, 2, 12, 10, '#ffffff', 2);
  pc.sparkle(12, 11, '#ffffff', gl.light);
}

function motifDagger(pc: PixelCanvas, bladeCol: string, glowCol: string, fan = false) {
  const bl = makeRamp(bladeCol);
  const gl = makeRamp(glowCol);
  if (fan) {
    pc.line(12, 19, 5, 5, bl.light, 1);
    pc.line(12, 19, 9, 3, gl.light, 1);
    pc.line(12, 19, 15, 3, gl.light, 1);
    pc.line(12, 19, 19, 5, bl.light, 1);
    pc.px(9, 3, '#ffffff');
    pc.px(15, 3, '#ffffff');
    pc.circle(12, 18, 2.2, gl.mid);
    return;
  }
  pc.line(5, 19, 19, 4, bl.light, 2);
  pc.line(6, 18, 20, 4, '#ffffff', 1);
  pc.line(5, 14, 11, 19, '#f2c14e', 2);
  pc.sparkle(19, 5, '#ffffff', gl.glint);
}

function motifBeam(pc: PixelCanvas, c1: string, c2: string, tri = false) {
  const r1 = makeRamp(c1);
  const r2 = makeRamp(c2);
  pc.line(2, 20, 21, 3, r2.mid, 5);
  pc.line(2, 20, 21, 3, r1.light, 3);
  pc.line(2, 20, 21, 3, '#ffffff', 1);
  if (tri) {
    pc.line(4, 22, 22, 6, '#38bdf8', 1);
    pc.line(1, 17, 19, 1, '#f472b6', 1);
  }
  pc.sparkle(6, 16, '#ffffff', r1.glint);
  pc.sparkle(18, 6, '#ffffff', r2.glint);
}

function motifFlaskTrap(pc: PixelCanvas, col: string) {
  const r = makeRamp(col);
  pc.shadedEllipse(12, 14, 6.5, 5.5, r);
  pc.shadedRect(10, 6, 4, 4, makeRamp('#cbd5e1'));
  pc.px(7, 8, r.glint);
  pc.px(16, 6, r.glint);
  pc.px(10, 12, '#ffffff');
  pc.px(15, 16, r.light);
  pc.line(4, 20, 20, 20, r.dark, 2);
}

function motifDash(pc: PixelCanvas, col: string, dir: 'fwd' | 'blink' = 'fwd') {
  const r = makeRamp(col);
  pc.line(3, 8, 13, 8, r.dark, 2);
  pc.line(2, 12, 16, 12, r.mid, 2);
  pc.line(4, 16, 13, 16, r.light, 2);
  if (dir === 'blink') {
    pc.sparkle(17, 12, '#ffffff', r.glint);
    pc.sparkle(6, 12, '#bdefff', r.light);
  } else {
    pc.shadedPoly([[13, 5], [22, 12], [13, 19], [16, 12]], r);
    pc.px(20, 12, '#ffffff');
  }
}

function motifCrosshair(pc: PixelCanvas, col: string, arrow = false) {
  const r = makeRamp(col);
  pc.circle(12, 12, 7.5, r.dark);
  pc.circle(12, 12, 6, r.light);
  pc.circle(12, 12, 4.5, '#090b14');
  pc.vline(12, 3, 18, r.glint);
  pc.hline(3, 12, 18, r.glint);
  pc.circle(12, 12, 2, arrow ? '#ffffff' : r.glint);
  if (arrow) {
    pc.line(4, 20, 14, 10, '#ffffff', 2);
  }
}

function motifBanner(pc: PixelCanvas, col: string) {
  const r = makeRamp(col);
  pc.vline(7, 3, 18, '#f2c14e');
  pc.shadedPoly([[8, 4], [20, 6], [17, 11], [20, 15], [8, 14]], r);
  pc.line(10, 7, 16, 8, '#ffffff', 1);
  pc.line(10, 11, 15, 11, r.glint, 1);
}

/* ---------- Bespoke per-skill painter registry (all 113 active skills!) ---------- */
const SKILL_ICON_PAINTERS: Record<string, IconPainter> = {
  // === TIER 1-4 CORE ===
  cleave: (pc) => { paintBackdrop(pc, '#92400e', '#1c1208'); motifSwordArc(pc, '#e2e8f0', '#f2c14e', true, 'spin'); },
  volley: (pc) => { paintBackdrop(pc, '#14532d', '#071c10'); motifBowShot(pc, '#86efac', '#d9f99d', 5); },
  nova: (pc) => { paintBackdrop(pc, '#0369a1', '#081a2c'); motifNova(pc, '#e0f2fe', '#38bdf8', 8); },
  shield_bash: (pc) => { paintBackdrop(pc, '#1e3a8a', '#0c152d'); motifShield(pc, '#60a5fa', '#e2e8f0', true); },
  warcry: (pc) => {
    paintBackdrop(pc, '#9a3412', '#1c0c06');
    motifBanner(pc, '#ff7a3d');
    pc.line(15, 4, 21, 2, '#ffe066', 1);
    pc.line(17, 10, 22, 10, '#ffe066', 1);
  },
  frost_lance: (pc) => {
    paintBackdrop(pc, '#0c4a6e', '#061826');
    pc.line(3, 21, 21, 3, '#7dd3fc', 3);
    pc.line(4, 20, 21, 3, '#ffffff', 1);
    pc.shadedPoly([[16, 2], [22, 2], [22, 8]], makeRamp('#e0f2fe'));
    pc.sparkle(12, 12, '#ffffff', '#38bdf8');
  },
  puncture: (pc) => {
    paintBackdrop(pc, '#7f1d1d', '#1c090b');
    pc.line(3, 19, 19, 5, '#fca5a5', 2);
    pc.shadedPoly([[15, 3], [22, 3], [20, 10]], makeRamp('#ff5d6c'));
    pc.px(11, 16, '#ef4444');
    pc.px(14, 18, '#b91c1c');
    pc.px(16, 20, '#ef4444');
  },
  dash: (pc) => { paintBackdrop(pc, '#581c87', '#140826'); motifDash(pc, '#d9a8ff', 'blink'); },
  trap: (pc) => { paintBackdrop(pc, '#365314', '#101d07'); motifFlaskTrap(pc, '#84cc16'); },
  meteor: (pc) => { paintBackdrop(pc, '#7c2d12', '#1d0905'); motifComet(pc, '#ff6b3d', '#fde047'); },
  earthshatter: (pc) => { paintBackdrop(pc, '#78350f', '#1c0e05'); motifSlam(pc, '#d97706', '#fb923c'); },
  siphon: (pc) => {
    paintBackdrop(pc, '#881337', '#200611');
    motifOrb(pc, '#ff4d79', '#fecdd3', true);
    pc.px(4, 12, '#fda4af');
    pc.px(20, 12, '#fda4af');
  },
  ricochet: (pc) => {
    paintBackdrop(pc, '#713f12', '#1c1205');
    pc.line(3, 18, 12, 5, '#ffe066', 2);
    pc.line(12, 5, 19, 15, '#fef08a', 2);
    pc.line(19, 15, 22, 7, '#ffffff', 1);
    pc.sparkle(12, 5, '#ffffff', '#fde047');
    pc.sparkle(19, 15, '#ffffff', '#f59e0b');
  },
  blight_orb: (pc) => { paintBackdrop(pc, '#581c87', '#170726'); motifOrb(pc, '#c026d3', '#f5d0fe', true); },
  tempest: (pc) => { paintBackdrop(pc, '#4c1d95', '#130829'); motifBolt(pc, '#d9a8ff', '#fde047', true); },
  blade_flurry: (pc) => {
    paintBackdrop(pc, '#881337', '#1c060c');
    motifSwordArc(pc, '#fca5a5', '#ff4d6d', false, 'up');
    pc.line(2, 13, 16, 3, '#ffffff', 1);
    pc.line(7, 20, 22, 8, '#ff7a8a', 1);
  },
  rain_of_arrows: (pc) => { paintBackdrop(pc, '#0c4a6e', '#081b29'); motifBowShot(pc, '#7fe0ff', '#bae6fd', 5, true); },
  hexblast: (pc) => {
    paintBackdrop(pc, '#6b21a8', '#1a082b');
    motifNova(pc, '#f5d0fe', '#e056fd', 6);
    pc.circle(12, 12, 2.2, '#ffffff');
  },
  cataclysm: (pc) => {
    paintBackdrop(pc, '#9a3412', '#220904');
    motifSlam(pc, '#ea580c', '#fde047');
    pc.sparkle(12, 6, '#ffffff', '#ff7a3d');
  },
  astral_barrage: (pc) => {
    paintBackdrop(pc, '#701a75', '#1b061d');
    motifBowShot(pc, '#f0abfc', '#fde047', 5);
    pc.sparkle(18, 6, '#ffffff', '#e879f9');
  },
  void_singularity: (pc) => {
    paintBackdrop(pc, '#3b0764', '#0b0314');
    pc.circle(12, 12, 8, '#7c3aed');
    pc.circle(12, 12, 5.5, '#090b14');
    pc.line(3, 5, 21, 19, '#e879f9', 1);
    pc.line(21, 5, 3, 19, '#a78bfa', 1);
    pc.circle(12, 12, 2, '#c084fc');
  },

  // === EXPANSION 1 ===
  cyclone_slash: (pc) => { paintBackdrop(pc, '#075985', '#061a29'); motifSwordArc(pc, '#e0f2fe', '#7fe0ff', true, 'spin'); },
  searing_lance: (pc) => { paintBackdrop(pc, '#7c2d12', '#1d0a04'); pc.line(3, 21, 21, 3, '#ff7a3d', 3); pc.line(4, 20, 21, 3, '#fef08a', 1); pc.sparkle(20, 4, '#ffffff', '#ff5924'); },
  frost_comet: (pc) => { paintBackdrop(pc, '#075985', '#061926'); motifComet(pc, '#7fe0ff', '#e0f2fe'); },
  venom_barrage: (pc) => { paintBackdrop(pc, '#365314', '#101d07'); motifBowShot(pc, '#84cc16', '#bef264', 5); },
  aegis_bastion: (pc) => { paintBackdrop(pc, '#1d4ed8', '#0a1738'); motifShield(pc, '#93c5fd', '#fde047', true); },
  solar_beam: (pc) => { paintBackdrop(pc, '#713f12', '#1c1204'); motifBeam(pc, '#fde047', '#f59e0b', false); },
  reaper_scythe: (pc) => {
    paintBackdrop(pc, '#881337', '#1d060d');
    pc.line(5, 21, 18, 5, '#78350f', 2);
    pc.shadedPoly([[18, 4], [8, 5], [4, 12], [10, 9], [18, 8]], makeRamp('#ff4d79'));
    pc.line(17, 5, 6, 10, '#ffffff', 1);
  },
  frost_shot: (pc) => { paintBackdrop(pc, '#0e7490', '#061b24'); motifBowShot(pc, '#7fe0ff', '#e0f2fe', 3); },
  chain_frost: (pc) => {
    paintBackdrop(pc, '#0c4a6e', '#061928');
    pc.shadedPoly([[5, 16], [9, 10], [11, 16]], makeRamp('#bdefff'));
    pc.shadedPoly([[11, 12], [14, 4], [17, 12]], makeRamp('#7fe0ff'));
    pc.shadedPoly([[16, 18], [19, 12], [21, 18]], makeRamp('#e0f2fe'));
    pc.line(9, 11, 14, 6, '#ffffff', 1);
    pc.line(15, 7, 19, 13, '#ffffff', 1);
  },
  molten_slam: (pc) => {
    paintBackdrop(pc, '#9a3412', '#200a04');
    motifSlam(pc, '#9a3412', '#ff7a3d');
    pc.circle(6, 7, 2.2, '#fb923c');
    pc.circle(18, 8, 2.2, '#fde047');
  },
  blade_vortex: (pc) => {
    paintBackdrop(pc, '#334155', '#0f172a');
    motifSwordArc(pc, '#f8fafc', '#94a3b8', true, 'spin');
    pc.circle(12, 12, 2, '#f2c14e');
  },
  piercing_snipe: (pc) => { paintBackdrop(pc, '#713f12', '#1b1104'); motifCrosshair(pc, '#fde047', true); },
  arc_nova: (pc) => { paintBackdrop(pc, '#713f12', '#1a1204'); motifOrb(pc, '#f59e0b', '#fef08a', true); },
  titan_leap: (pc) => {
    paintBackdrop(pc, '#7c2d12', '#1c0b05');
    pc.line(4, 15, 12, 4, '#fde047', 2);
    pc.line(12, 4, 20, 15, '#fb923c', 2);
    motifSlam(pc, '#78350f', '#fde047');
  },
  splitting_steel: (pc) => {
    paintBackdrop(pc, '#334155', '#0f172a');
    pc.line(4, 12, 13, 12, '#e2e8f0', 2);
    pc.line(13, 12, 20, 5, '#7fe0ff', 1);
    pc.line(13, 12, 21, 12, '#ffffff', 1);
    pc.line(13, 12, 20, 19, '#7fe0ff', 1);
    pc.sparkle(13, 12, '#ffffff', '#cfd6eb');
  },
  plague_surge: (pc) => {
    paintBackdrop(pc, '#365314', '#0e1b06');
    pc.line(3, 16, 21, 16, '#84cc16', 2);
    pc.line(5, 12, 19, 12, '#a3e635', 2);
    pc.line(7, 8, 17, 8, '#d9f99d', 2);
    pc.px(12, 5, '#ffffff');
  },
  judgment_cleave: (pc) => {
    paintBackdrop(pc, '#854d0e', '#1f1204');
    pc.line(12, 2, 12, 20, '#fef08a', 4);
    pc.line(12, 2, 12, 20, '#ffffff', 1);
    pc.hline(6, 7, 12, '#f59e0b');
    pc.sparkle(12, 14, '#ffffff', '#fde047');
  },
  eclipse_volley: (pc) => {
    paintBackdrop(pc, '#4c1d95', '#120726');
    pc.circle(12, 12, 6, '#e056fd');
    pc.circle(14, 10, 5, '#120726');
    motifBowShot(pc, '#c98aff', '#7fe0ff', 3);
  },
  supernova: (pc) => { paintBackdrop(pc, '#9a3412', '#1c0a0d'); motifNova(pc, '#fef08a', '#ff6b3d', 12); },

  // === SUMMONER ===
  summon_swarm: (pc) => { paintBackdrop(pc, '#581c87', '#150826'); motifSkull(pc, '#e9d5ff', '#c084fc'); },
  convocation: (pc) => { paintBackdrop(pc, '#0c4a6e', '#071a29'); motifNova(pc, '#e0f2fe', '#7fe0ff', 6); pc.circle(12, 12, 2.5, '#f2c14e'); },
  bone_offering: (pc) => {
    paintBackdrop(pc, '#475569', '#111622');
    pc.line(5, 19, 19, 5, '#f1f5f9', 3);
    pc.line(5, 5, 19, 19, '#e2e8f0', 3);
    pc.sparkle(12, 12, '#ffe066', '#94a3b8');
  },
  minion_detonate: (pc) => { paintBackdrop(pc, '#7c2d12', '#1c0806'); motifSkull(pc, '#fed7aa', '#ff5924'); pc.sparkle(19, 5, '#fde047', '#ff5924'); },
  spirit_chains: (pc) => {
    paintBackdrop(pc, '#6b21a8', '#170726');
    pc.line(4, 19, 20, 5, '#e056fd', 2);
    pc.circle(8, 15, 3, '#c084fc');
    pc.circle(15, 8, 3, '#f5d0fe');
    pc.circle(8, 15, 1.4, '#090b14');
    pc.circle(15, 8, 1.4, '#090b14');
  },
  spectral_legion: (pc) => {
    paintBackdrop(pc, '#155e75', '#061a26');
    pc.line(4, 18, 16, 4, '#7fe0ff', 2);
    pc.line(9, 20, 21, 6, '#e0f2fe', 2);
    pc.line(2, 14, 12, 2, '#c084fc', 1);
  },
  abyssal_choir: (pc) => {
    paintBackdrop(pc, '#713f12', '#1b1106');
    motifBolt(pc, '#fde047', '#c084fc', true);
    pc.sparkle(12, 12, '#ffffff', '#fde047');
  },
  sovereign_apotheosis: (pc) => { paintBackdrop(pc, '#581c87', '#160624'); motifSkull(pc, '#f5d0fe', '#fde047', true); },

  // === EXPANSION 2 ===
  seismic_slam: (pc) => { paintBackdrop(pc, '#7c2d12', '#1b0b05'); motifSlam(pc, '#94a3b8', '#ff9a47'); },
  crimson_bladestorm: (pc) => { paintBackdrop(pc, '#881337', '#1e060d'); motifSwordArc(pc, '#fecdd3', '#ff4d6d', true, 'spin'); },
  sunder_wave: (pc) => { paintBackdrop(pc, '#9a3412', '#1e0904'); motifSlam(pc, '#fb923c', '#fde047'); },
  riposte_aegis: (pc) => { paintBackdrop(pc, '#854d0e', '#1c1205'); motifShield(pc, '#fde047', '#f8fafc', true); },
  shrapnel_barrage: (pc) => { paintBackdrop(pc, '#854d0e', '#1c1205'); motifBowShot(pc, '#f2c14e', '#fef08a', 5); },
  venom_snare: (pc) => { paintBackdrop(pc, '#14532d', '#081d0f'); motifFlaskTrap(pc, '#54d17a'); },
  phantom_volley: (pc) => { paintBackdrop(pc, '#0c4a6e', '#071b2b'); motifBowShot(pc, '#7fe0ff', '#f0f9ff', 5); },
  starfall_rain: (pc) => { paintBackdrop(pc, '#854d0e', '#1f0e06'); motifBowShot(pc, '#ffe066', '#ff9a47', 5, true); },
  frostblink_nova: (pc) => { paintBackdrop(pc, '#0e7490', '#061c26'); motifDash(pc, '#bdefff', 'blink'); },
  stormbrand: (pc) => { paintBackdrop(pc, '#713f12', '#1c1404'); motifCrosshair(pc, '#ffe066'); motifBolt(pc, '#fde047', '#38bdf8'); },
  prismatic_beam: (pc) => { paintBackdrop(pc, '#581c87', '#100c24'); motifBeam(pc, '#f472b6', '#7fe0ff', true); },
  arcane_comet: (pc) => { paintBackdrop(pc, '#075985', '#150826'); motifComet(pc, '#7fe0ff', '#ff7a3d'); },
  convocation_surge: (pc) => { paintBackdrop(pc, '#115e59', '#051e1c'); motifNova(pc, '#ccfbf1', '#5eead4', 8); },
  carrion_swarm: (pc) => {
    paintBackdrop(pc, '#581c87', '#160824');
    pc.line(5, 11, 10, 14, '#c084fc', 2);
    pc.line(10, 14, 15, 11, '#c084fc', 2);
    pc.line(10, 6, 14, 8, '#f0abfc', 1);
    pc.line(14, 8, 19, 6, '#f0abfc', 1);
    pc.px(12, 13, '#fde047');
  },
  soul_offering: (pc) => { paintBackdrop(pc, '#6b21a8', '#190624'); motifNova(pc, '#f5d0fe', '#d946ef', 6); },
  necrotic_pillar: (pc) => {
    paintBackdrop(pc, '#115e59', '#061d1c');
    pc.shadedRect(9, 4, 6, 16, makeRamp('#99f6e4'));
    pc.shadedRect(5, 10, 3, 10, makeRamp('#5eead4'));
    pc.shadedRect(16, 10, 3, 10, makeRamp('#5eead4'));
    pc.sparkle(12, 4, '#ffffff', '#c084fc');
  },

  // === THIEF & CROSSBOW ===
  shadow_stab: (pc) => { paintBackdrop(pc, '#065f46', '#041f18'); motifDagger(pc, '#6ee7b7', '#34d399'); },
  fan_of_knives: (pc) => { paintBackdrop(pc, '#365314', '#0f1d06'); motifDagger(pc, '#d9f99d', '#a3e635', true); },
  scimitar_whirl: (pc) => { paintBackdrop(pc, '#854d0e', '#1c1205'); motifSwordArc(pc, '#fde047', '#fbbf24', false, 'spin'); },
  boltcaster_burst: (pc) => { paintBackdrop(pc, '#78350f', '#1c0f04'); motifCrossbow(pc, '#92400e', '#f59e0b', true); },
  smoke_bomb: (pc) => {
    paintBackdrop(pc, '#312e81', '#0f0e26');
    pc.circle(9, 13, 5, '#475569');
    pc.circle(15, 11, 5, '#64748b');
    pc.circle(12, 9, 4, '#94a3b8');
    pc.circle(12, 16, 3, '#6366f1');
  },
  crimson_garrote: (pc) => { paintBackdrop(pc, '#881337', '#1e060e'); motifDagger(pc, '#fda4af', '#fb7185'); pc.line(4, 15, 20, 15, '#ef4444', 1); },
  explosive_quarrel: (pc) => { paintBackdrop(pc, '#9a3412', '#1d0904'); motifCrossbow(pc, '#78350f', '#ff7a3d', true); motifNova(pc, '#fef08a', '#ff5924', 5); },
  corsair_riposte: (pc) => { paintBackdrop(pc, '#0369a1', '#071c2b'); motifSwordArc(pc, '#e0f2fe', '#38bdf8', true, 'up'); },
  phantom_blades: (pc) => { paintBackdrop(pc, '#065f46', '#041f16'); motifDagger(pc, '#6ee7b7', '#10b981', true); },
  siege_railbolt: (pc) => { paintBackdrop(pc, '#854d0e', '#1c1404'); motifBeam(pc, '#fde047', '#f59e0b'); },
  shadow_clone_barrage: (pc) => { paintBackdrop(pc, '#115e59', '#051d1b'); motifDagger(pc, '#99f6e4', '#2dd4bf', true); pc.sparkle(12, 11, '#ffffff', '#2dd4bf'); },
  ballista_barrage: (pc) => { paintBackdrop(pc, '#9a3412', '#1d0a04'); motifBowShot(pc, '#ff9a47', '#fef08a', 5, true); },
  sunder_quake: (pc) => { paintBackdrop(pc, '#9a3412', '#1f0c05'); motifSlam(pc, '#b45309', '#f97316'); },
  prismatic_nova: (pc) => {
    paintBackdrop(pc, '#831843', '#160724');
    pc.circle(12, 12, 9, '#f472b6');
    pc.circle(12, 12, 6.5, '#38bdf8');
    pc.circle(12, 12, 4, '#fde047');
    pc.sparkle(12, 12, '#ffffff', '#f472b6');
  },

  // === COMBO PRIMERS & FINISHERS ===
  sunder_uppercut: (pc) => { paintBackdrop(pc, '#9a3412', '#1d0b05'); motifSwordArc(pc, '#fed7aa', '#fb923c', false, 'up'); },
  shatterbrand_strike: (pc) => { paintBackdrop(pc, '#0369a1', '#071b2c'); motifSwordArc(pc, '#e0f2fe', '#38bdf8', true, 'down'); pc.sparkle(12, 12, '#ffffff', '#7fe0ff'); },
  marked_shot: (pc) => { paintBackdrop(pc, '#854d0e', '#1c1405'); motifCrosshair(pc, '#ffe066', true); },
  rupture_bolt: (pc) => { paintBackdrop(pc, '#9f1239', '#1e060c'); motifCrossbow(pc, '#9f1239', '#ff5d6c', true); },
  glacial_primer: (pc) => { paintBackdrop(pc, '#075985', '#061926'); pc.shadedPoly([[12, 3], [19, 12], [12, 21], [5, 12]], makeRamp('#7fe0ff')); pc.sparkle(12, 10, '#ffffff', '#bdefff'); },
  aether_detonate: (pc) => { paintBackdrop(pc, '#6b21a8', '#160728'); motifNova(pc, '#fde047', '#c084fc', 8); },
  crippling_feint: (pc) => { paintBackdrop(pc, '#9d174d', '#1f0713'); motifDash(pc, '#f472b6', 'fwd'); },
  executioners_finale: (pc) => {
    paintBackdrop(pc, '#881337', '#1e060b');
    pc.line(12, 2, 12, 21, '#f8fafc', 2);
    pc.shadedPoly([[5, 4], [19, 4], [15, 13], [9, 13]], makeRamp('#ff4d79'));
    pc.sparkle(12, 12, '#ffffff', '#fda4af');
  },
  blight_command: (pc) => { paintBackdrop(pc, '#365314', '#0e1b06'); motifSkull(pc, '#d9f99d', '#84cc16'); },
  soul_rend_finale: (pc) => { paintBackdrop(pc, '#701a75', '#1a061e'); motifNova(pc, '#f5d0fe', '#e056fd', 8); motifDagger(pc, '#ffffff', '#e056fd'); },

  // === GUNBLADE ===
  trigger_slash: (pc) => { paintBackdrop(pc, '#92400e', '#1c0f04'); motifGunblade(pc, '#e2e8f0', '#f59e0b', false); },
  recoil_vault: (pc) => { paintBackdrop(pc, '#9a3412', '#1c0a04'); motifDash(pc, '#ff7a3d', 'fwd'); pc.sparkle(7, 15, '#fef08a', '#ff5924'); },
  salvo_overdrive: (pc) => { paintBackdrop(pc, '#92400e', '#1c1004'); motifGunblade(pc, '#fde047', '#fbbf24', true); },
  caliber_execution: (pc) => { paintBackdrop(pc, '#991b1b', '#1c0606'); motifCrosshair(pc, '#ef4444'); motifGunblade(pc, '#fca5a5', '#ef4444', true); },
  bayonet_flurry: (pc) => { paintBackdrop(pc, '#1e3a8a', '#09152c'); motifGunblade(pc, '#93c5fd', '#7fe0ff', false); },
  ricochet_burst: (pc) => { paintBackdrop(pc, '#713f12', '#1a1204'); motifGunblade(pc, '#fef08a', '#fde047', true); motifBolt(pc, '#fde047', '#ffffff'); },
  powder_mortar: (pc) => { paintBackdrop(pc, '#9a3412', '#1e0a04'); motifComet(pc, '#ff7a3d', '#fde047'); },
  aether_gunblade_barrage: (pc) => { paintBackdrop(pc, '#854d0e', '#1c0f0a'); motifGunblade(pc, '#fde047', '#f59e0b', true); motifNova(pc, '#ffffff', '#38bdf8', 6); },

  // === LATE-GAME MASTERIES ===
  tempest_flurry: (pc) => { paintBackdrop(pc, '#0369a1', '#071b2c'); motifSwordArc(pc, '#e0f2fe', '#7fe0ff', true, 'up'); motifBolt(pc, '#7fe0ff', '#ffffff'); },
  sovereign_riposte_slash: (pc) => { paintBackdrop(pc, '#881337', '#1e060e'); motifSwordArc(pc, '#ffe4e6', '#ff4d79', true, 'down'); },
  worldbreaker_quake: (pc) => { paintBackdrop(pc, '#9a3412', '#200a04'); motifSlam(pc, '#ea580c', '#fb923c'); },
  cataclysm_cleave: (pc) => { paintBackdrop(pc, '#9a3412', '#1d0604'); motifSwordArc(pc, '#fef08a', '#ff5924', true, 'down'); },
  phantom_lotus: (pc) => { paintBackdrop(pc, '#065f46', '#041f18'); motifNova(pc, '#a7f3d0', '#34d399', 8); },
  nightfall_eviscerate: (pc) => { paintBackdrop(pc, '#064e3b', '#041914'); motifDagger(pc, '#6ee7b7', '#10b981'); motifSwordArc(pc, '#10b981', '#047857', false, 'down'); },
  sandstorm_dervish: (pc) => { paintBackdrop(pc, '#854d0e', '#1c1205'); motifSwordArc(pc, '#fef08a', '#fbbf24', true, 'spin'); },
  mirage_scimitar_dance: (pc) => { paintBackdrop(pc, '#854d0e', '#1a1106'); motifDagger(pc, '#fde047', '#f59e0b', true); },
  starfall_barrage: (pc) => { paintBackdrop(pc, '#0369a1', '#071929'); motifBowShot(pc, '#38bdf8', '#e0f2fe', 5, true); },
  horizon_piercer: (pc) => { paintBackdrop(pc, '#854d0e', '#1d1004'); motifBeam(pc, '#ffe066', '#fb923c'); },
  siege_ballista_bolt: (pc) => { paintBackdrop(pc, '#9a3412', '#1e0b04'); motifCrossbow(pc, '#9a3412', '#f97316', true); },
  thunder_repeater_storm: (pc) => { paintBackdrop(pc, '#0e7490', '#071c26'); motifCrossbow(pc, '#38bdf8', '#67e8f9', true); motifBolt(pc, '#e0f2fe', '#67e8f9'); },
  aether_discharge_slug: (pc) => { paintBackdrop(pc, '#9a3412', '#1d0b06'); motifGunblade(pc, '#ff9a47', '#fef08a', true); },
  glacial_comet: (pc) => { paintBackdrop(pc, '#075985', '#051824'); motifComet(pc, '#7fe0ff', '#bae6fd'); },
  astral_singularity: (pc) => { paintBackdrop(pc, '#581c87', '#0e041f'); motifOrb(pc, '#c084fc', '#f5d0fe', true); motifNova(pc, '#ffffff', '#7c3aed', 6); },
  choir_of_ash: (pc) => { paintBackdrop(pc, '#4c1d95', '#150a26'); motifSkull(pc, '#ddd6fe', '#a78bfa', true); },
  aegis_cataclysm: (pc) => { paintBackdrop(pc, '#1e3a8a', '#0a152e'); motifShield(pc, '#93c5fd', '#fde047', true); motifNova(pc, '#ffffff', '#60a5fa', 6); },

  // === 30 BESPOKE SPELLBLADE SKILL ICONS (ZERO FALLBACK) ===
  aether_cleave: (pc) => { paintBackdrop(pc, '#0284c7', '#081a30'); motifSwordArc(pc, '#e0f2fe', '#38bdf8', true, 'down'); pc.sparkle(18, 6, '#ffffff', '#7fe0ff'); },
  spark_lunge: (pc) => { paintBackdrop(pc, '#854d0e', '#1a1204'); motifDash(pc, '#fde047', 'fwd'); motifBolt(pc, '#ffffff', '#facc15', false); },
  frost_riposte: (pc) => { paintBackdrop(pc, '#0e7490', '#071b24'); motifShield(pc, '#67e8f9', '#e0f2fe', false); motifDagger(pc, '#e0f2fe', '#38bdf8', true); },
  cinder_edge: (pc) => { paintBackdrop(pc, '#9a3412', '#1f0804'); motifSwordArc(pc, '#fef08a', '#ff7a3d', true, 'up'); motifComet(pc, '#ff5233', '#fde047'); },
  rune_thrust: (pc) => { paintBackdrop(pc, '#4c1d95', '#120826'); motifBeam(pc, '#c4b5fd', '#a78bfa'); pc.circle(17, 7, 3.2, '#ffffff'); pc.circle(17, 7, 1.8, '#818cf8'); },
  blink_slash: (pc) => { paintBackdrop(pc, '#581c87', '#130624'); motifDash(pc, '#e879f9', 'blink'); motifSwordArc(pc, '#ffffff', '#d946ef', false, 'up'); },
  prism_ward: (pc) => { paintBackdrop(pc, '#0369a1', '#07182b'); motifShield(pc, '#38bdf8', '#c084fc', true); pc.sparkle(12, 11, '#ffffff', '#7fe0ff'); },
  void_cut: (pc) => { paintBackdrop(pc, '#701a75', '#19051f'); motifOrb(pc, '#d946ef', '#4c1d95', false); motifSwordArc(pc, '#f5d0fe', '#e056fd', true, 'down'); },
  spellstrike_nova: (pc) => { paintBackdrop(pc, '#3730a3', '#0b0e2a'); motifNova(pc, '#ffffff', '#818cf8', 8); pc.line(12, 3, 12, 16, '#e0f2fe', 2); pc.hline(9, 13, 7, '#f2c14e'); },
  arc_whirl: (pc) => { paintBackdrop(pc, '#854d0e', '#1a1604'); motifSwordArc(pc, '#fef08a', '#facc15', true, 'spin'); motifBolt(pc, '#ffffff', '#38bdf8', false); },
  glacier_fang: (pc) => { paintBackdrop(pc, '#075985', '#051926'); pc.shadedPoly([[12, 3], [17, 12], [12, 21], [7, 12]], makeRamp('#7fe0ff')); motifSwordArc(pc, '#ffffff', '#38bdf8', false, 'down'); pc.sparkle(12, 8, '#ffffff', '#bae6fd'); },
  pyre_spiral: (pc) => { paintBackdrop(pc, '#9a3412', '#1d0904'); motifOrb(pc, '#fb923c', '#fef08a', true); motifSwordArc(pc, '#fde047', '#ff5233', true, 'spin'); },
  tome_barrage: (pc) => { paintBackdrop(pc, '#1d4ed8', '#081430'); pc.shadedRect(4, 10, 8, 10, makeRamp('#3b82f6')); pc.vline(8, 10, 10, '#fde047'); pc.line(12, 9, 20, 4, '#e0f2fe', 2); pc.line(13, 14, 21, 11, '#7fe0ff', 2); pc.line(12, 18, 20, 18, '#c084fc', 2); },
  siphon_edge: (pc) => { paintBackdrop(pc, '#881337', '#1c050d'); motifSwordArc(pc, '#fecdd3', '#f43f5e', true, 'down'); pc.circle(16, 16, 3.2, '#f43f5e'); pc.circle(16, 15, 1.5, '#fecdd3'); pc.sparkle(8, 7, '#c084fc', '#f43f5e'); },
  gravity_slam: (pc) => { paintBackdrop(pc, '#581c87', '#110621'); motifSlam(pc, '#a855f7', '#e879f9'); pc.circle(12, 10, 3.2, '#09070f'); pc.sparkle(12, 10, '#ffffff', '#c084fc'); },
  tempest_step: (pc) => { paintBackdrop(pc, '#0369a1', '#071b2e'); motifBolt(pc, '#38bdf8', '#ffffff', true); motifDash(pc, '#7fe0ff', 'blink'); },
  astral_cross: (pc) => { paintBackdrop(pc, '#1e3a8a', '#071029'); pc.line(3, 3, 20, 20, '#60a5fa', 3); pc.line(20, 3, 3, 20, '#c084fc', 3); pc.line(4, 4, 19, 19, '#ffffff', 1); pc.line(19, 4, 4, 19, '#ffffff', 1); pc.sparkle(12, 12, '#ffffff', '#fde047'); },
  blade_vortex_ring: (pc) => { paintBackdrop(pc, '#4c1d95', '#0f0824'); motifOrb(pc, '#818cf8', '#e0f2fe', false); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const x1 = Math.round(12 + Math.cos(a) * 5), y1 = Math.round(12 + Math.sin(a) * 5); const x2 = Math.round(12 + Math.cos(a) * 10), y2 = Math.round(12 + Math.sin(a) * 10); pc.line(x1, y1, x2, y2, i % 2 === 0 ? '#ffffff' : '#7fe0ff', 1); } },
  cataclysm_brand: (pc) => { paintBackdrop(pc, '#7f1d1d', '#1c0505'); motifFlaskTrap(pc, '#ff5233'); motifNova(pc, '#fde047', '#ff7a3d', 6); },
  thunder_judgment: (pc) => { paintBackdrop(pc, '#713f12', '#170f03'); for (let i = 0; i < 3; i++) { const sx = 6 + i * 6; pc.line(sx, 2, sx, 16, i === 1 ? '#ffffff' : '#fef08a', 2); pc.hline(sx - 2, 13, 5, '#f2c14e'); } pc.hline(3, 19, 18, '#38bdf8'); },
  shatter_mirror: (pc) => { paintBackdrop(pc, '#075985', '#051726'); motifSwordArc(pc, '#bae6fd', '#7fe0ff', false, 'down'); motifSwordArc(pc, '#ffffff', '#38bdf8', false, 'up'); pc.sparkle(12, 12, '#ffffff', '#bae6fd'); },
  chaos_rend: (pc) => { paintBackdrop(pc, '#701a75', '#17041c'); pc.line(3, 7, 19, 4, '#e056fd', 2); pc.line(3, 12, 21, 12, '#ffffff', 2); pc.line(3, 17, 19, 20, '#c084fc', 2); pc.sparkle(19, 12, '#8ee05a', '#e056fd'); },
  mana_overdrive: (pc) => { paintBackdrop(pc, '#0284c7', '#051529'); motifBanner(pc, '#38bdf8'); pc.line(6, 18, 18, 6, '#ffffff', 2); pc.sparkle(17, 7, '#fde047', '#7fe0ff'); },
  prism_spear: (pc) => { paintBackdrop(pc, '#6b21a8', '#140624'); motifBeam(pc, '#f0abfc', '#7fe0ff'); pc.shadedPoly([[15, 3], [21, 3], [21, 9]], makeRamp('#ffffff')); pc.sparkle(18, 6, '#ffffff', '#fde047'); },
  starfall_execution: (pc) => { paintBackdrop(pc, '#854d0e', '#1a0e05'); motifComet(pc, '#fde047', '#38bdf8'); motifSwordArc(pc, '#ffffff', '#f59e0b', true, 'down'); },
  eternal_conduit: (pc) => { paintBackdrop(pc, '#0369a1', '#061529'); pc.line(5, 19, 13, 4, '#7fe0ff', 2); pc.line(11, 19, 19, 4, '#e0f2fe', 2); pc.hline(4, 15, 5, '#f2c14e'); pc.hline(10, 15, 5, '#f2c14e'); pc.sparkle(12, 11, '#ffffff', '#c084fc'); },
  rift_eclipse: (pc) => { paintBackdrop(pc, '#581c87', '#0c041a'); pc.circle(12, 12, 8, '#fb923c'); pc.circle(12, 12, 6.2, '#09070f'); pc.circle(12, 12, 4.5, '#c084fc'); pc.circle(12, 12, 2.5, '#09070f'); pc.sparkle(12, 4, '#ffffff', '#fde047'); },
  supernova_breaker: (pc) => { paintBackdrop(pc, '#9a3412', '#1f0703'); motifSlam(pc, '#ff7a3d', '#fde047'); motifNova(pc, '#ffffff', '#ff5233', 8); },
  cistern_spellstorm: (pc) => { paintBackdrop(pc, '#0369a1', '#081226'); pc.line(4, 3, 6, 17, '#ff7a3d', 2); pc.line(9, 2, 11, 18, '#7fe0ff', 2); pc.line(14, 3, 16, 17, '#fde047', 2); pc.line(18, 4, 20, 18, '#e056fd', 2); pc.hline(3, 20, 18, '#ffffff'); },
  sovereign_verdict: (pc) => { paintBackdrop(pc, '#854d0e', '#140c1f'); motifBeam(pc, '#f2c14e', '#7fe0ff'); pc.line(3, 14, 21, 6, '#ff7a3d', 2); pc.line(3, 18, 21, 10, '#c084fc', 2); pc.sparkle(12, 12, '#ffffff', '#fde047'); }
};

function drawFallbackSkillIcon(pc: PixelCanvas, skillId: string, col: string) {
  let hash = 0;
  for (let i = 0; i < skillId.length; i++) hash = (hash * 31 + skillId.charCodeAt(i)) | 0;
  paintBackdrop(pc, col || '#60a5fa', '#111827');
  const style = Math.abs(hash) % 4;
  if (style === 0) motifNova(pc, '#ffffff', col || '#7fe0ff', 6);
  else if (style === 1) motifSwordArc(pc, '#e2e8f0', col || '#f2c14e', false, 'down');
  else if (style === 2) motifOrb(pc, col || '#c084fc', '#ffffff', true);
  else motifBolt(pc, col || '#fde047', '#ffffff', true);
}

function renderSkillToCanvas(pc: PixelCanvas, skillId: string, color: string) {
  const painter = SKILL_ICON_PAINTERS[skillId];
  if (painter) painter(pc, color);
  else drawFallbackSkillIcon(pc, skillId, color);
  pc.applyPixelBevel(0.14);
  pc.autoOutline('#090b14');
}

const _svgCache: Record<string, string> = {};

/** Crisp 24x24 pixel-art SVG icon for menus, skill tabs, cards, and tooltips. */
export function getPixelSkillSVG(skillId: string, color = '#7fe0ff', px = 28): string {
  const key = `${skillId}|${color}`;
  if (!_svgCache[key]) {
    const pc = new PixelCanvas(24, 24);
    renderSkillToCanvas(pc, skillId, color);
    _svgCache[key] = pc.toSVGInner();
  }
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" shape-rendering="crispEdges" style="display:block;flex:0 0 auto;image-rendering:pixelated">${_svgCache[key]}</svg>`;
}

/** Fast cached 24x24 sprite drawn down cleanly inside compact HUD skill bar slots. */
export function drawHudSkillPixelIcon(
  g: CanvasRenderingContext2D,
  skillId: string,
  color: string,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 1
) {
  const spr = getCachedSprite(`hud_skill_${skillId}_${color}`, 24, 24, (pc) => {
    renderSkillToCanvas(pc, skillId, color);
  });
  g.save();
  g.globalAlpha = alpha;
  const prevSmooth = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = false;
  g.drawImage(spr, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  g.imageSmoothingEnabled = prevSmooth;
  g.restore();
}
