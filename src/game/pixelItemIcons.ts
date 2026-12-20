/* eslint-disable @typescript-eslint/no-explicit-any */
/* ============================================================================
   TERRARIA BEAM-BLADE / SAPPHIRUN-INSPIRED 24x24 PIXEL-ART ITEM ICON GENERATOR
   Converts procedural 24x24 PixelCanvas artwork with 5-tone hue-shifted ramps,
   pixel bevels & crisp 1px #090b14 auto-outlines into run-length-merged
   shape-rendering="crispEdges" SVG icons AND cached ground-drop sprites!
   ============================================================================ */
import { PixelCanvas, makeRamp, getCachedSprite, blitSprite } from './pixelSpriteEngine';

function makePixelIcon(draw: (pc: PixelCanvas) => void): string {
  const pc = new PixelCanvas(24, 24);
  draw(pc);
  pc.applyPixelBevel(0.16);
  pc.autoOutline('#090b14');
  return pc.toSVGInner();
}

function drawPixelSword(
  pc: PixelCanvas,
  bladeCol: string,
  coreCol: string,
  guardCol: string,
  gripCol: string,
  broad = false,
  serrated = false
) {
  const bl = makeRamp(bladeCol);
  const cr = makeRamp(coreCol);
  const gd = makeRamp(guardCol);
  const gr = makeRamp(gripCol);
  // Diagonal Terraria 45-degree blade (top-right to bottom-left like Beam Blade / Sapphirun!)
  const start = broad ? 2 : 3;
  const end = 15;
  for (let i = start; i <= end; i++) {
    const x = 22 - i;
    const y = i;
    pc.px(x, y, cr.glint);
    pc.px(x - 1, y, bl.light);
    pc.px(x, y + 1, bl.mid);
    if (broad) {
      pc.px(x - 2, y, bl.mid);
      pc.px(x, y + 2, bl.dark);
      if (serrated && i % 3 === 0) {
        pc.px(x - 3, y - 1, cr.light);
        pc.px(x + 1, y + 3, bl.dark);
      }
    } else if (serrated && i % 3 === 0) {
      pc.px(x - 2, y, cr.light);
    }
  }
  // Sharp gleaming tip
  pc.px(22 - start + 1, start - 1, '#ffffff');
  pc.px(22 - start, start - 1, cr.glint);
  pc.px(22 - start + 1, start, bl.light);
  // Winged Crossguard
  pc.line(4, 12, 12, 20, gd.mid, 2);
  pc.px(8, 16, cr.light);
  pc.px(4, 12, gd.glint);
  pc.px(12, 20, gd.dark);
  // Grip & Jeweled Pommel
  pc.line(6, 18, 3, 21, gr.mid, 2);
  pc.circle(2, 21, 1.3, gd.light);
}

function drawPixelKatana(
  pc: PixelCanvas,
  bladeCol: string,
  edgeCol: string,
  tsubaCol: string,
  wrapCol: string,
  isYamato = false
) {
  const bl = makeRamp(bladeCol);
  const ed = makeRamp(edgeCol);
  const ts = makeRamp(tsubaCol);
  const wr = makeRamp(wrapCol);
  // Sleek curved katana blade sweeping from bottom-left (9,15) to razor tip (21,2)
  const curve: [number, number][] = [
    [9, 15], [10, 14], [11, 13], [12, 12], [13, 11], [14, 10],
    [15, 9], [16, 8], [17, 7], [18, 5], [19, 4], [20, 3], [21, 2]
  ];
  for (let i = 0; i < curve.length; i++) {
    const [x, y] = curve[i];
    pc.px(x, y, bl.dark); // dark mune spine
    pc.px(x + 1, y, bl.light);
    pc.px(x + 1, y + 1, ed.glint); // gleaming hamon cutting edge
    if (isYamato && i % 3 === 1) pc.px(x + 2, y + 1, '#7fe0ff');
  }
  // Razor kissaki tip glint
  pc.px(21, 2, '#ffffff');
  pc.px(22, 2, '#e0f7ff');
  if (isYamato) {
    // Dark indigo-lacquered saya (scabbard) accent parallel below blade + dimensional spark
    pc.line(11, 18, 19, 10, '#1e1b4b', 1);
    pc.line(12, 18, 19, 11, '#312e81', 1);
    pc.px(15, 14, '#f2c14e'); // gilded sageo cord knot
    pc.sparkle(20, 4, '#ffffff', '#7fe0ff');
  }
  // Ornate oval Tsuba (handguard)
  pc.line(7, 13, 11, 17, ts.light, 2);
  pc.px(9, 15, ts.glint);
  // Diamond-braided Tsuka hilt (traditional white/blue wrap for Yamato)
  for (let i = 0; i < 6; i++) {
    const gx = 8 - i;
    const gy = 16 + i;
    pc.px(gx, gy, i % 2 === 0 ? wr.light : '#f8fafc');
    pc.px(gx - 1, gy, wr.dark);
  }
  pc.px(2, 21, ts.glint); // kashira pommel cap
}

function drawPixelDagger(pc: PixelCanvas, bladeCol: string, guardCol: string, gemCol: string, wavy = false, curved = false) {
  const bl = makeRamp(bladeCol);
  const gd = makeRamp(guardCol);
  if (wavy) {
    // Wavy Kris dagger
    const pts: [number, number][] = [[19, 4], [17, 6], [18, 8], [15, 10], [16, 12], [13, 14], [11, 15]];
    for (let i = 0; i < pts.length - 1; i++) {
      pc.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], bl.light, 2);
      pc.px(pts[i][0], pts[i][1], '#ffffff');
    }
  } else if (curved) {
    // Curved Kukri / Scimitar blade
    pc.shadedPoly([[20, 3], [21, 7], [18, 12], [11, 17], [9, 15], [15, 11], [18, 6]], bl);
    pc.line(19, 4, 12, 14, '#ffffff', 1);
  } else {
    pc.line(19, 4, 10, 14, bl.mid, 2);
    pc.line(19, 4, 11, 13, '#ffffff', 1);
  }
  pc.line(7, 13, 12, 18, gd.mid, 2);
  pc.line(8, 16, 4, 20, '#3b2838', 2);
  pc.px(4, 20, gemCol);
}

function drawPixelBow(pc: PixelCanvas, limbCol: string, trimCol: string, arrowCol: string, heavy = false) {
  const lm = makeRamp(limbCol);
  const tr = makeRamp(trimCol);
  const ar = makeRamp(arrowCol);
  const pts: [number, number][] = [[15, 3], [11, 6], [9, 12], [11, 18], [15, 21]];
  for (let i = 0; i < pts.length - 1; i++) {
    pc.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], lm.mid, heavy ? 3 : 2);
    pc.px(pts[i][0], pts[i][1], tr.light);
  }
  pc.vline(15, 4, 16, '#e2e8f0');
  pc.hline(5, 12, 15, ar.light);
  pc.shadedPoly([[18, 9], [22, 12], [18, 15]], ar);
  pc.px(21, 12, '#ffffff');
}

function drawPixelCrossbow(pc: PixelCanvas, stockCol: string, prodCol: string, boltCol: string, repeater = false) {
  const st = makeRamp(stockCol);
  const pr = makeRamp(prodCol);
  const bt = makeRamp(boltCol);
  pc.line(5, 19, 16, 8, st.mid, 3);
  pc.line(9, 4, 16, 8, pr.light, 2);
  pc.line(16, 8, 20, 15, pr.mid, 2);
  pc.line(9, 4, 20, 15, '#e2e8f0', 1);
  pc.line(9, 15, 21, 3, bt.glint, 2);
  pc.px(21, 3, '#ffffff');
  if (repeater) {
    pc.shadedRect(10, 9, 5, 5, makeRamp('#f2c14e'));
    pc.px(12, 11, '#7fe0ff');
  }
}

function drawPixelGunblade(
  pc: PixelCanvas,
  bladeCol: string,
  barrelCol: string,
  trimCol: string,
  glowCol: string,
  style: 'pistol' | 'rifle' | 'shotgun'
) {
  const bl = makeRamp(bladeCol);
  const br = makeRamp(barrelCol);
  const tr = makeRamp(trimCol);
  const gl = makeRamp(glowCol);
  if (style === 'pistol') {
    pc.shadedPoly([[3, 21], [7, 15], [10, 17], [6, 22]], tr);
    pc.shadedRect(8, 12, 6, 5, tr);
    pc.circle(11, 14, 2.2, gl.light);
    pc.shadedPoly([[11, 11], [20, 2], [22, 4], [13, 13]], br);
    pc.shadedPoly([[12, 13], [22, 5], [22, 8], [14, 16]], bl);
    pc.line(13, 14, 21, 6, '#ffffff', 1);
    pc.sparkle(20, 4, '#ffffff', gl.glint);
  } else if (style === 'rifle') {
    pc.shadedPoly([[2, 21], [8, 15], [10, 17], [4, 23]], tr);
    pc.shadedPoly([[7, 14], [19, 2], [21, 4], [9, 16]], br);
    pc.shadedPoly([[10, 15], [22, 4], [22, 9], [13, 18]], bl);
    pc.line(9, 13, 19, 3, gl.glint, 1);
    pc.shadedRect(9, 10, 4, 3, tr);
    pc.sparkle(21, 4, '#ffffff', gl.light);
  } else {
    pc.shadedPoly([[2, 20], [8, 14], [11, 17], [5, 23]], tr);
    pc.shadedRect(7, 11, 7, 6, tr);
    pc.circle(10, 14, 2.5, gl.glint);
    pc.shadedPoly([[10, 10], [18, 2], [22, 6], [14, 14]], br);
    pc.shadedPoly([[12, 13], [21, 5], [22, 11], [15, 18]], bl);
    pc.line(14, 14, 21, 7, '#ffffff', 1);
    pc.sparkle(19, 4, '#ffffff', gl.light);
  }
}

function drawPixelAmmo(pc: PixelCanvas, leatherCol: string, brassCol: string, tipCol: string) {
  const l = makeRamp(leatherCol);
  const b = makeRamp(brassCol);
  const t = makeRamp(tipCol);
  pc.shadedPoly([[3, 18], [18, 3], [21, 6], [6, 21]], l);
  const shells = [
    [6, 15],
    [9, 12],
    [12, 9],
    [15, 6]
  ];
  for (const [sx, sy] of shells) {
    pc.shadedRect(sx, sy, 3, 5, b);
    pc.px(sx + 1, sy - 1, t.glint);
    pc.px(sx + 1, sy, t.light);
  }
  pc.sparkle(16, 6, '#ffffff', t.glint);
}

function drawPixelStaff(pc: PixelCanvas, shaftCol: string, gemCol: string, crownCol: string, isWand = false) {
  const sh = makeRamp(shaftCol);
  const gm = makeRamp(gemCol);
  const cr = makeRamp(crownCol);
  pc.line(isWand ? 5 : 3, isWand ? 19 : 21, 15, 9, sh.mid, 2);
  pc.line(13, 8, 16, 11, cr.light, 2);
  pc.shadedPoly([[18, 3], [22, 7], [18, 11], [14, 7]], gm);
  pc.sparkle(18, 6, '#ffffff');
}

function drawPixelHelm(
  pc: PixelCanvas,
  baseCol: string,
  trimCol: string,
  eyeCol: string,
  style: 'great' | 'hood' | 'circlet' | 'crown' | 'mask' | 'sallet' | 'horned' | 'saltmask' | 'prism_crown' | 'crimson_crown'
) {
  const b = makeRamp(baseCol);
  const t = makeRamp(trimCol);
  const e = makeRamp(eyeCol);
  if (style === 'circlet') {
    // Winged arcane tiara with levitating prism jewel
    pc.line(3, 14, 7, 10, t.light, 1);
    pc.line(21, 14, 17, 10, t.light, 1);
    pc.line(4, 16, 8, 11, b.light, 2);
    pc.line(8, 11, 16, 11, b.light, 2);
    pc.line(16, 11, 20, 16, b.mid, 2);
    pc.shadedPoly([[12, 3], [15, 9], [12, 15], [9, 9]], e);
    pc.px(12, 7, '#ffffff');
    pc.px(6, 11, t.glint);
    pc.px(18, 11, t.glint);
  } else if (style === 'hood') {
    // Deep ranger cowl with peaked crest, brooch & rim trim
    pc.shadedPoly([[4, 20], [6, 8], [12, 3], [18, 8], [20, 20], [14, 19], [12, 17], [10, 19]], b);
    pc.shadedEllipse(12, 12, 4.2, 4.4, makeRamp('#0b1020'));
    pc.line(7, 16, 10, 7, t.light, 1);
    pc.line(17, 16, 14, 7, t.mid, 1);
    pc.px(10, 12, eyeCol);
    pc.px(14, 12, eyeCol);
    pc.shadedRect(10, 17, 4, 2, t);
    pc.px(12, 17, '#ffffff');
  } else if (style === 'mask') {
    // Sleek duskstalker half-mask with brow cowl, glowing visor slits & trailing scarf
    pc.shadedPoly([[18, 12], [22, 15], [20, 18], [16, 15]], t);
    pc.shadedPoly([[5, 18], [7, 6], [12, 4], [17, 6], [19, 18], [12, 20]], b);
    pc.shadedPoly([[7, 11], [17, 11], [16, 18], [12, 19], [8, 18]], makeRamp('#1c1934'));
    pc.hline(8, 12, 3, eyeCol);
    pc.hline(13, 12, 3, eyeCol);
    pc.hline(8, 15, 8, t.light);
    pc.px(12, 17, e.glint);
  } else if (style === 'saltmask') {
    // Cracked alabaster porcelain salt-mask with weeping sapphire tears
    pc.shadedPoly([[6, 5], [12, 3], [18, 5], [19, 13], [15, 20], [12, 21], [9, 20], [5, 13]], b);
    pc.hline(8, 10, 3, '#0b1020');
    pc.hline(13, 10, 3, '#0b1020');
    pc.px(9, 10, eyeCol);
    pc.px(14, 10, eyeCol);
    pc.vline(9, 11, 5, '#7fe0ff');
    pc.vline(14, 11, 4, '#7fe0ff');
    pc.line(12, 5, 11, 9, '#64748b', 1);
    pc.line(11, 9, 13, 12, '#64748b', 1);
    pc.hline(9, 16, 6, t.light);
  } else if (style === 'crown' || style === 'prism_crown' || style === 'crimson_crown') {
    // Radiant multi-spired sovereign crown with jeweled band
    const topPeak = style === 'prism_crown' ? 2 : 4;
    pc.shadedPoly([[4, 19], [4, 8], [7, 11], [9, 6], [12, 10], [12, topPeak], [15, 6], [17, 11], [20, 8], [20, 19]], b);
    pc.hline(5, 16, 14, t.glint);
    pc.hline(5, 18, 14, b.deep);
    pc.px(7, 13, style === 'prism_crown' ? '#7fe0ff' : e.glint);
    pc.px(12, 13, style === 'crimson_crown' ? '#ffffff' : eyeCol);
    pc.px(17, 13, style === 'prism_crown' ? '#f0abfc' : e.glint);
    if (style === 'prism_crown') {
      pc.sparkle(12, 4, '#ffffff', '#7fe0ff');
      pc.px(4, 7, '#f0abfc');
      pc.px(20, 7, '#7fe0ff');
    } else if (style === 'crimson_crown') {
      pc.sparkle(12, 6, '#ffe066', '#ff5d6c');
    }
  } else if (style === 'sallet') {
    // Swept brigandine kettle-sallet with flared neckguard & emerald plume
    pc.shadedPoly([[9, 4], [14, 2], [18, 5], [15, 7]], e);
    pc.shadedPoly([[4, 17], [6, 8], [12, 5], [18, 8], [21, 17], [15, 19], [9, 19]], b);
    pc.hline(5, 16, 15, t.light);
    pc.rect(7, 11, 10, 2, '#090b14');
    pc.px(10, 12, eyeCol);
    pc.px(14, 12, eyeCol);
    pc.vline(12, 7, 10, t.mid);
  } else if (style === 'horned') {
    // Heavy warlord horned greathelm with swept tusks & glowing slit
    pc.shadedPoly([[6, 11], [2, 4], [5, 3], [8, 8]], t);
    pc.shadedPoly([[18, 11], [22, 4], [19, 3], [16, 8]], t);
    pc.shadedPoly([[6, 20], [6, 8], [12, 4], [18, 8], [18, 20], [14, 20], [14, 14], [10, 14], [10, 20]], b);
    pc.rect(8, 10, 8, 2, '#090b14');
    pc.hline(9, 10, 6, eyeCol);
    pc.vline(12, 5, 4, t.glint);
  } else {
    // Classic forged steel greathelm with crest plume, brow band & breathing vents
    pc.shadedPoly([[10, 3], [12, 1], [15, 3], [13, 6], [11, 6]], makeRamp(eyeCol));
    pc.shadedPoly([[6, 20], [6, 8], [12, 4], [18, 8], [18, 20], [14, 20], [14, 14], [10, 14], [10, 20]], b);
    pc.hline(7, 9, 10, t.light);
    pc.vline(12, 5, 14, t.light);
    pc.rect(7, 11, 10, 2, '#090b14');
    pc.px(9, 11, eyeCol);
    pc.px(14, 11, eyeCol);
    pc.px(8, 16, '#090b14');
    pc.px(16, 16, '#090b14');
  }
}

function drawPixelArmor(
  pc: PixelCanvas,
  baseCol: string,
  trimCol: string,
  coreCol: string,
  style: 'plate' | 'robe' | 'leather' | 'hybrid' | 'saintplate' | 'shadowcoat' | 'lensplate' | 'glass_plate'
) {
  const b = makeRamp(baseCol);
  const t = makeRamp(trimCol);
  const c = makeRamp(coreCol);
  if (style === 'robe') {
    // Wide arcane vestment with rune collar, layered stole & glowing core sigil
    pc.shadedPoly([[7, 4], [12, 7], [17, 4], [21, 9], [16, 12], [19, 21], [5, 21], [8, 12], [3, 9]], b);
    pc.shadedRect(10, 8, 4, 13, t);
    pc.hline(7, 6, 10, c.light);
    pc.shadedPoly([[12, 9], [14, 12], [12, 15], [10, 12]], c);
    pc.px(12, 11, '#ffffff');
    pc.hline(6, 19, 12, t.light);
    pc.hline(6, 20, 12, c.mid);
  } else if (style === 'shadowcoat') {
    // High-collared duskweave trench coat with twin crossed sashes & split tails
    pc.shadedPoly([[6, 3], [9, 6], [15, 6], [18, 3], [21, 9], [17, 13], [20, 21], [14, 21], [12, 17], [10, 21], [4, 21], [7, 13], [3, 9]], b);
    pc.line(7, 6, 15, 16, t.light, 1);
    pc.line(17, 6, 9, 16, t.light, 1);
    pc.hline(8, 14, 8, t.mid);
    pc.px(12, 11, c.glint);
    pc.px(12, 14, '#ffffff');
    pc.hline(5, 20, 4, c.light);
    pc.hline(15, 20, 4, c.light);
  } else if (style === 'leather') {
    // Ranger stalker jerkin with single pauldron, cross bandolier, pouch & buckle
    pc.shadedPoly([[4, 7], [9, 4], [12, 7], [15, 4], [20, 7], [18, 19], [15, 17], [15, 20], [9, 20], [9, 17], [6, 19]], b);
    pc.shadedPoly([[3, 7], [8, 4], [9, 8], [4, 10]], makeRamp('#5e3e28'));
    pc.line(7, 6, 16, 17, '#c48a54', 2);
    pc.shadedRect(14, 12, 3, 4, makeRamp('#7d4f2f'));
    pc.shadedRect(10, 10, 4, 3, t);
    pc.px(12, 11, '#ffffff');
    pc.hline(8, 16, 8, '#3b2416');
  } else if (style === 'saintplate') {
    // Gilded Templar cuirass with winged shoulder pauldrons & heraldic tabard cross
    pc.shadedPoly([[2, 6], [8, 4], [10, 8], [4, 11]], t);
    pc.shadedPoly([[22, 6], [16, 4], [14, 8], [20, 11]], t);
    pc.shadedPoly([[6, 5], [12, 6], [18, 5], [18, 13], [16, 21], [8, 21], [6, 13]], b);
    pc.shadedRect(10, 7, 4, 14, makeRamp('#1e293b'));
    pc.vline(12, 8, 11, t.glint);
    pc.hline(9, 11, 6, t.glint);
    pc.px(12, 11, coreCol);
    pc.sparkle(12, 11, '#ffffff', c.glint);
  } else if (style === 'lensplate') {
    // Mirrored Cistern prism-glass cuirass with glowing refraction lens core
    pc.shadedPoly([[4, 6], [9, 4], [12, 6], [15, 4], [20, 6], [21, 10], [17, 13], [17, 20], [7, 20], [7, 13], [3, 10]], b);
    pc.hline(6, 6, 12, t.light);
    pc.shadedEllipse(12, 12, 4, 4, t);
    pc.shadedEllipse(12, 12, 2.5, 2.5, c);
    pc.sparkle(11, 11, '#ffffff', t.glint);
  } else if (style === 'glass_plate') {
    // Fractured crimson glass-heart plate with glowing golden vein cracks
    pc.shadedPoly([[5, 5], [10, 4], [12, 6], [14, 4], [19, 5], [21, 10], [17, 12], [17, 20], [7, 20], [7, 12], [3, 10]], b);
    pc.line(7, 7, 12, 12, c.glint, 1);
    pc.line(12, 12, 17, 8, c.glint, 1);
    pc.line(12, 12, 10, 19, t.light, 1);
    pc.line(12, 12, 15, 18, t.light, 1);
    pc.sparkle(12, 12, '#ffffff', c.glint);
  } else if (style === 'hybrid') {
    // Riveted scale-brigandine with asymmetric iron pauldron & layered hip lames
    pc.shadedPoly([[4, 6], [9, 4], [12, 6], [15, 4], [20, 6], [21, 10], [17, 12], [17, 20], [7, 20], [7, 12], [3, 10]], b);
    pc.shadedPoly([[2, 6], [8, 4], [9, 10], [3, 11]], makeRamp('#8f9db8'));
    pc.hline(8, 10, 8, '#cfd9f2');
    pc.hline(8, 13, 8, '#9aa8cc');
    pc.hline(8, 16, 8, '#cfd9f2');
    pc.px(8, 11, t.glint);
    pc.px(15, 11, t.glint);
    pc.circle(12, 9, 1.5, coreCol);
  } else {
    // Heavy forged Vanguard plate cuirass with flared pauldrons, gorget & belt buckle
    pc.shadedPoly([[5, 5], [10, 4], [12, 6], [14, 4], [19, 5], [21, 10], [17, 12], [17, 20], [7, 20], [7, 12], [3, 10]], b);
    pc.hline(8, 6, 8, b.light);
    pc.vline(12, 7, 12, t.light);
    pc.hline(7, 15, 10, t.dark);
    pc.shadedRect(10, 14, 4, 3, t);
    pc.circle(12, 10, 1.6, coreCol);
    pc.px(5, 7, '#eef4ff');
    pc.px(18, 7, '#cbd5e1');
  }
}

function drawPixelGloves(
  pc: PixelCanvas,
  baseCol: string,
  trimCol: string,
  style: 'plate' | 'wraps' | 'silk' | 'brigandine' | 'templar' | 'mirage' = 'plate'
) {
  const b = makeRamp(baseCol);
  const t = makeRamp(trimCol);
  if (style === 'wraps') {
    // Sleek laced leather archer bracers with exposed nimble fingers
    pc.shadedPoly([[7, 10], [17, 10], [17, 19], [7, 19]], b);
    pc.line(7, 11, 17, 15, t.light, 1);
    pc.line(17, 11, 7, 15, t.mid, 1);
    pc.rect(7, 6, 2, 4, '#e2be96');
    pc.rect(10, 5, 2, 5, '#e2be96');
    pc.rect(13, 5, 2, 5, '#e2be96');
    pc.rect(16, 7, 2, 3, '#e2be96');
  } else if (style === 'silk') {
    // Ornate arcane velvet cuffs with levitating spark gem
    pc.shadedPoly([[7, 9], [10, 9], [10, 5], [14, 5], [14, 9], [17, 9], [18, 19], [6, 19]], b);
    pc.hline(6, 16, 12, t.light);
    pc.hline(6, 18, 12, '#f2c14e');
    pc.sparkle(12, 12, '#ffffff', t.glint);
  } else if (style === 'brigandine') {
    // Riveted knuckle-guard scale vambraces
    pc.shadedPoly([[6, 9], [10, 9], [10, 5], [14, 5], [14, 9], [18, 9], [18, 19], [6, 19]], b);
    pc.hline(6, 10, 12, '#cfd9f2');
    pc.hline(7, 14, 10, t.light);
    pc.px(8, 11, '#f2c14e');
    pc.px(12, 11, '#f2c14e');
    pc.px(16, 11, '#f2c14e');
  } else if (style === 'templar') {
    // Gilded flared-cuff knight gauntlets with radiant ward boss
    pc.shadedPoly([[5, 19], [6, 9], [10, 9], [10, 5], [14, 5], [14, 9], [18, 9], [19, 19]], b);
    pc.shadedPoly([[6, 15], [18, 15], [19, 19], [5, 19]], t);
    pc.px(12, 11, '#ffffff');
    pc.px(12, 17, '#7fe0ff');
  } else if (style === 'mirage') {
    // Dark shadowsilk claw-wraps with crescent wrist-blade edge
    pc.shadedPoly([[6, 10], [9, 6], [12, 9], [15, 5], [18, 10], [18, 19], [6, 19]], b);
    pc.line(18, 12, 22, 8, t.glint, 1);
    pc.hline(7, 16, 10, t.light);
    pc.px(12, 12, '#7fe0ff');
  } else {
    // Heavy articulated steel plate gauntlets
    pc.shadedPoly([[6, 10], [10, 10], [10, 5], [14, 5], [14, 10], [18, 10], [18, 19], [6, 19]], b);
    pc.hline(7, 10, 10, '#eef4ff');
    pc.hline(7, 15, 10, t.light);
    pc.hline(7, 17, 10, t.dark);
    pc.px(12, 12, t.glint);
  }
}

function drawPixelGreaves(
  pc: PixelCanvas,
  baseCol: string,
  trimCol: string,
  style: 'plate' | 'stalker' | 'astral' | 'brigandine' | 'templar' | 'mirage' = 'plate',
  accentCol?: string
) {
  const b = makeRamp(baseCol);
  const t = makeRamp(trimCol);
  const ac = makeRamp(accentCol || trimCol);
  if (style === 'stalker') {
    // Slim emerald leather & shadow-mesh greaves with angled shin straps
    pc.shadedPoly([[7, 4], [17, 4], [17, 11], [15, 20], [13, 20], [13, 12], [11, 12], [11, 20], [9, 20], [7, 11]], b);
    pc.hline(7, 5, 10, t.light);
    pc.line(7, 9, 10, 13, t.mid, 1);
    pc.line(16, 9, 13, 13, t.mid, 1);
    pc.hline(8, 16, 3, ac.glint);
    pc.hline(13, 16, 3, ac.glint);
  } else if (style === 'astral') {
    // Flowing royal-indigo silk cuisses with gold hem & arcane cyan thigh runes
    pc.shadedPoly([[6, 4], [18, 4], [19, 14], [17, 20], [13, 20], [12, 13], [11, 20], [7, 20], [5, 14]], b);
    pc.hline(6, 5, 12, '#f2c14e');
    pc.vline(12, 5, 8, '#f2c14e');
    pc.px(8, 10, t.glint);
    pc.px(16, 10, t.glint);
    pc.px(8, 14, ac.glint);
    pc.px(16, 14, ac.glint);
    pc.hline(7, 19, 4, '#f2c14e');
    pc.hline(13, 19, 4, '#f2c14e');
  } else if (style === 'brigandine') {
    // Layered riveted bronze-leather brigandine cuisses with iron scale knee bands
    pc.shadedPoly([[6, 4], [18, 4], [18, 12], [16, 20], [13, 20], [13, 11], [11, 11], [11, 20], [8, 20], [6, 12]], b);
    pc.hline(6, 6, 12, '#cfd9f2');
    pc.hline(7, 10, 4, t.light);
    pc.hline(13, 10, 4, t.light);
    pc.hline(8, 14, 3, '#cfd9f2');
    pc.hline(13, 14, 3, '#cfd9f2');
    pc.px(8, 8, '#f2c14e');
    pc.px(15, 8, '#f2c14e');
  } else if (style === 'templar') {
    // Gilded steel-blue Templar greaves with radiant ward knee-shields & gold tasset trim
    pc.shadedPoly([[5, 4], [19, 4], [18, 13], [16, 20], [13, 20], [13, 11], [11, 11], [11, 20], [8, 20], [6, 13]], b);
    pc.hline(6, 5, 12, t.light);
    pc.shadedRect(7, 10, 4, 4, t);
    pc.shadedRect(13, 10, 4, 4, t);
    pc.px(9, 12, ac.glint);
    pc.px(15, 12, ac.glint);
    pc.vline(12, 5, 6, t.glint);
  } else if (style === 'mirage') {
    // Midnight shadowsilk greaves with crescent amethyst knee-guards & cyan shimmer
    pc.shadedPoly([[6, 4], [18, 4], [17, 12], [16, 20], [13, 20], [13, 12], [11, 12], [11, 20], [8, 20], [7, 12]], b);
    pc.hline(7, 5, 10, t.light);
    pc.shadedPoly([[7, 10], [10, 9], [10, 14], [7, 13]], t);
    pc.shadedPoly([[17, 10], [14, 9], [14, 14], [17, 13]], t);
    pc.px(8, 11, ac.glint);
    pc.px(15, 11, ac.glint);
    pc.px(9, 17, ac.light);
    pc.px(14, 17, ac.light);
  } else {
    // Classic Heavy Iron Vanguard Plate Greaves with gold kneecap bosses
    pc.shadedPoly([[6, 4], [18, 4], [18, 12], [16, 20], [13, 20], [13, 11], [11, 11], [11, 20], [8, 20], [6, 12]], b);
    pc.rect(7, 11, 3, 3, t.light);
    pc.rect(14, 11, 3, 3, t.light);
    pc.hline(7, 5, 10, b.light);
  }
}

function drawPixelBoots(
  pc: PixelCanvas,
  baseCol: string,
  trimCol: string,
  wingCol?: string,
  style: 'plate' | 'strider' | 'slippers' | 'brigandine' | 'templar' | 'mirage' = 'plate'
) {
  const b = makeRamp(baseCol);
  const t = makeRamp(trimCol);
  if (style === 'slippers') {
    // Embroidered arcane silk slippers with curled toe & floating rune ring
    pc.shadedPoly([[7, 11], [13, 11], [16, 14], [20, 13], [21, 16], [19, 19], [7, 19]], b);
    pc.hline(7, 12, 6, t.light);
    pc.hline(7, 18, 12, '#f2c14e');
    pc.px(19, 13, t.glint);
    pc.px(11, 15, '#ffffff');
  } else if (style === 'strider') {
    // Cuffed leather ranger striders with buckle strap & optional mercury wing
    pc.shadedPoly([[7, 4], [14, 4], [13, 13], [19, 14], [19, 19], [7, 19]], b);
    pc.hline(6, 7, 8, t.light);
    pc.hline(7, 13, 7, '#c48a54');
    pc.px(13, 13, '#ffe066');
    pc.hline(7, 18, 12, b.deep);
    if (wingCol) {
      pc.shadedPoly([[4, 10], [7, 9], [7, 14], [2, 14]], makeRamp(wingCol));
    }
  } else if (style === 'brigandine') {
    // Riveted bronze-leather boots with steel toe cap
    pc.shadedPoly([[7, 5], [13, 5], [13, 13], [19, 14], [19, 19], [7, 19]], b);
    pc.shadedRect(15, 14, 4, 5, makeRamp('#94a3b8'));
    pc.hline(7, 6, 6, t.light);
    pc.hline(7, 11, 6, '#cfd9f2');
    pc.px(8, 9, '#f2c14e');
  } else if (style === 'templar') {
    // Gilded winged-ankle knight sabatons with radiant trim
    pc.shadedPoly([[7, 4], [13, 4], [13, 13], [20, 14], [20, 19], [7, 19]], b);
    pc.hline(7, 5, 6, t.glint);
    pc.shadedPoly([[4, 8], [7, 7], [7, 12], [3, 12]], t);
    pc.hline(12, 15, 7, t.light);
    pc.px(14, 15, '#7fe0ff');
  } else if (style === 'mirage') {
    // Sleek midnight shadowstep boots with glowing crescent sole
    pc.shadedPoly([[7, 6], [13, 6], [14, 14], [20, 15], [19, 19], [7, 19]], b);
    pc.hline(7, 18, 12, t.glint);
    pc.line(12, 8, 14, 14, '#7fe0ff', 1);
    pc.px(18, 16, '#ffffff');
  } else {
    // Classic forged iron plated sabatons
    pc.shadedPoly([[7, 5], [13, 5], [13, 13], [19, 14], [19, 19], [7, 19]], b);
    pc.hline(7, 6, 6, b.light);
    pc.hline(7, 18, 12, b.deep);
    pc.hline(13, 14, 5, t.light);
    pc.px(9, 10, t.glint);
    if (wingCol) {
      pc.shadedPoly([[4, 11], [7, 10], [7, 14], [3, 14]], makeRamp(wingCol));
    }
  }
}

function drawPixelBelt(pc: PixelCanvas, strapCol: string, buckleCol: string, sideCol?: string) {
  const st = makeRamp(strapCol);
  const bk = makeRamp(buckleCol);
  pc.shadedRect(3, 9, 18, 6, st);
  if (sideCol) {
    pc.shadedRect(5, 9, 3, 6, makeRamp(sideCol));
    pc.shadedRect(16, 9, 3, 6, makeRamp(sideCol));
  }
  pc.shadedPoly([[12, 6], [16, 12], [12, 18], [8, 12]], bk);
  pc.px(12, 12, '#ffffff');
}

function drawPixelShield(pc: PixelCanvas, baseCol: string, trimCol: string, coreCol: string) {
  const b = makeRamp(baseCol);
  const t = makeRamp(trimCol);
  pc.shadedPoly([[5, 4], [19, 4], [19, 12], [12, 21], [5, 12]], b);
  pc.vline(12, 6, 13, t.light);
  pc.hline(7, 11, 10, t.light);
  pc.circle(12, 11, 2, coreCol);
}

function drawPixelOrb(pc: PixelCanvas, shellCol: string, coreCol: string) {
  const sh = makeRamp(shellCol);
  const cr = makeRamp(coreCol);
  pc.shadedEllipse(12, 12, 7.5, 7.5, sh);
  pc.shadedEllipse(12, 12, 4.2, 4.2, cr);
  pc.sparkle(9, 9, '#ffffff');
}

function drawPixelBook(pc: PixelCanvas, coverCol: string, trimCol: string, runeCol: string) {
  const c = makeRamp(coverCol);
  const t = makeRamp(trimCol);
  pc.shadedRect(5, 4, 14, 16, c);
  pc.vline(7, 4, 16, t.light);
  pc.shadedPoly([[13, 8], [16, 12], [13, 16], [10, 12]], makeRamp(runeCol));
  pc.px(13, 11, '#ffffff');
}

function drawPixelQuiver(pc: PixelCanvas, bodyCol: string, trimCol: string, fletchCol: string) {
  const b = makeRamp(bodyCol);
  const t = makeRamp(trimCol);
  pc.shadedPoly([[8, 7], [16, 5], [14, 20], [8, 19]], b);
  pc.hline(8, 11, 7, t.light);
  pc.line(10, 7, 9, 2, '#ffffff', 1);
  pc.line(13, 6, 13, 2, fletchCol, 1);
  pc.line(15, 6, 17, 3, '#ffe066', 1);
}

function drawPixelRing(pc: PixelCanvas, bandCol: string, gemCol: string) {
  const bd = makeRamp(bandCol);
  const gm = makeRamp(gemCol);
  pc.circle(12, 14, 5.5, bd.mid);
  pc.circle(12, 14, 3.2, '#090b14');
  // Hollow center cleanly
  for (let y = 11; y <= 17; y++) {
    for (let x = 9; x <= 15; x++) {
      if ((x - 12) * (x - 12) + (y - 14) * (y - 14) < 7) pc.clearPx(x, y);
    }
  }
  pc.shadedPoly([[12, 4], [15, 7], [12, 10], [9, 7]], gm);
  pc.px(11, 6, '#ffffff');
}

function drawPixelAmulet(pc: PixelCanvas, chainCol: string, gemCol: string) {
  const ch = makeRamp(chainCol);
  const gm = makeRamp(gemCol);
  pc.line(6, 5, 10, 9, ch.light, 1);
  pc.line(18, 5, 14, 9, ch.light, 1);
  pc.shadedPoly([[12, 8], [17, 14], [12, 20], [7, 14]], gm);
  pc.sparkle(11, 12, '#ffffff');
}

function drawPixelFlask(pc: PixelCanvas, liquidCol: string, corkCol = '#c48a54') {
  const lq = makeRamp(liquidCol);
  pc.shadedRect(9, 3, 6, 3, makeRamp(corkCol));
  pc.shadedPoly([[10, 6], [14, 6], [14, 9], [18, 14], [18, 20], [6, 20], [6, 14], [10, 9]], makeRamp('#3b4c63'));
  pc.shadedRect(7, 14, 10, 5, lq);
  pc.vline(9, 14, 4, '#ffffff');
}

function drawPixelHammer(pc: PixelCanvas, headCol: string, trimCol: string, coreCol: string) {
  const hd = makeRamp(headCol);
  const tr = makeRamp(trimCol);
  pc.line(4, 20, 15, 9, '#7d5333', 2);
  pc.shadedPoly([[10, 5], [16, 2], [22, 8], [16, 14], [10, 8]], hd);
  pc.line(13, 4, 19, 10, tr.light, 2);
  pc.px(16, 7, coreCol);
}

function drawPixelBuckler(
  pc: PixelCanvas,
  rimCol: string,
  bodyCol: string,
  bossCol: string,
  style: 'iron' | 'spiked' | 'runed' | 'gilded' | 'mirror' | 'wardens' | 'quicksilver' | 'sunglass'
) {
  const rm = makeRamp(rimCol);
  const bd = makeRamp(bodyCol);
  const bs = makeRamp(bossCol);
  const cx = 12;
  const cy = 12;

  if (style === 'spiked' || style === 'wardens') {
    // 8 sharp radial duelist spikes jutting from the perimeter
    const sp = makeRamp(style === 'wardens' ? '#ffe066' : '#cbd5e1');
    pc.line(12, 1, 12, 23, sp.light, 1);
    pc.line(1, 12, 23, 12, sp.light, 1);
    pc.line(4, 4, 20, 20, sp.mid, 1);
    pc.line(20, 4, 4, 20, sp.mid, 1);
    pc.px(12, 1, '#ffffff');
    pc.px(12, 23, sp.dark);
    pc.px(1, 12, '#ffffff');
    pc.px(23, 12, sp.dark);
  } else if (style === 'sunglass') {
    // Sunburst solar flare rays around rondache
    const ray = makeRamp('#ff9a47');
    for (let a = 0; a < 8; a++) {
      const ang = (Math.PI * 2 * a) / 8;
      const rx = Math.round(cx + Math.cos(ang) * 10);
      const ry = Math.round(cy + Math.sin(ang) * 10);
      pc.line(cx, cy, rx, ry, a % 2 === 0 ? '#ffe066' : ray.mid, 1);
    }
  } else if (style === 'quicksilver') {
    // Sleek swept mercury wing-flanges on top-right & bottom-left
    pc.shadedPoly([[16, 4], [22, 2], [20, 9]], makeRamp('#9be0ff'));
    pc.shadedPoly([[8, 20], [2, 22], [4, 15]], makeRamp('#38bdf8'));
  }

  // Outer forged rim
  if (style === 'mirror') {
    // Octagonal beveled mirror-glass targe
    pc.shadedPoly([[8, 3], [16, 3], [21, 8], [21, 16], [16, 21], [8, 21], [3, 16], [3, 8]], rm);
    pc.shadedPoly([[9, 5], [15, 5], [19, 9], [19, 15], [15, 19], [9, 19], [5, 15], [5, 9]], bd);
    pc.line(7, 16, 16, 7, '#ffffff', 2);
    pc.line(10, 17, 17, 10, '#bdefff', 1);
  } else if (style === 'runed') {
    // Hex-etched crystal-rimmed arcane buckler
    pc.shadedEllipse(cx, cy, 8.6, 8.6, rm);
    pc.shadedEllipse(cx, cy, 6.4, 6.4, bd);
    pc.line(8, 12, 12, 8, bs.glint, 1);
    pc.line(12, 8, 16, 12, bs.glint, 1);
    pc.line(16, 12, 12, 16, bs.light, 1);
    pc.line(12, 16, 8, 12, bs.light, 1);
  } else {
    pc.shadedEllipse(cx, cy, 8.4, 8.4, rm);
    pc.shadedEllipse(cx, cy, 6.2, 6.2, bd);
  }

  // Concentric flutes / rivets / filigree
  if (style === 'iron') {
    pc.hline(6, 12, 12, rm.dark);
    pc.vline(12, 6, 12, rm.dark);
    pc.px(7, 7, '#e2e8f0');
    pc.px(17, 7, '#e2e8f0');
    pc.px(7, 17, '#e2e8f0');
    pc.px(17, 17, '#e2e8f0');
  } else if (style === 'gilded') {
    pc.line(7, 7, 17, 17, rm.glint, 1);
    pc.line(17, 7, 7, 17, rm.glint, 1);
    pc.px(12, 4, '#ffffff');
    pc.px(12, 20, rm.light);
    pc.px(4, 12, '#ffffff');
    pc.px(20, 12, rm.light);
  } else if (style === 'wardens') {
    // Crimson heraldic chevron & gold cross
    pc.shadedPoly([[8, 9], [16, 9], [12, 17]], makeRamp('#dc2626'));
    pc.vline(12, 6, 12, '#ffe066');
    pc.hline(8, 11, 8, '#ffe066');
  } else if (style === 'quicksilver') {
    // Spiral liquid-mercury sheen
    pc.line(7, 10, 15, 7, '#ffffff', 1);
    pc.line(9, 16, 17, 13, '#7fe0ff', 1);
  } else if (style === 'sunglass') {
    // Inner glowing solar prism lens
    pc.shadedEllipse(cx, cy, 4.4, 4.4, makeRamp('#fbbf24'));
  }

  // Central parry boss / gem
  pc.shadedEllipse(cx, cy, 2.8, 2.8, bs);
  pc.px(cx - 1, cy - 1, '#ffffff');
  if (style === 'mirror' || style === 'sunglass' || style === 'runed') {
    pc.sparkle(cx, cy, '#ffffff', bs.glint);
  }
}

function drawPixelWandblade(
  pc: PixelCanvas,
  bladeCol: string,
  wandCol: string,
  guardCol: string,
  glowCol: string
) {
  // Shortsword + Wand fused hybrid: spiral runed wand-hilt feeding a crystal-cored shortsword blade!
  const b = makeRamp(bladeCol);
  const w = makeRamp(wandCol);
  const g = makeRamp(guardCol);
  const gl = makeRamp(glowCol);
  // Wand-hilt with spiral inlay (bottom-left)
  pc.line(3, 21, 9, 15, w.dark, 2);
  pc.line(4, 20, 8, 16, w.light, 1);
  pc.px(3, 21, gl.glint);
  pc.px(6, 18, gl.light);
  // Winged arcane crossguard
  pc.line(6, 12, 12, 18, g.mid, 2);
  pc.px(6, 12, g.glint);
  pc.px(12, 18, g.dark);
  pc.px(9, 15, gl.glint);
  // Crystal-cored shortsword blade extending up-right
  pc.shadedPoly(
    [
      [9, 13],
      [18, 4],
      [21, 3],
      [20, 6],
      [11, 15]
    ],
    b
  );
  // Glowing wand-conduit core channel down center of blade
  pc.line(10, 14, 19, 5, gl.light, 1);
  pc.px(19, 5, '#ffffff');
  pc.sparkle(20, 4, '#ffffff', gl.mid);
  pc.px(14, 10, '#ffffff');
}

function drawPixelTomeblade(
  pc: PixelCanvas,
  bladeCol: string,
  tomeCol: string,
  trimCol: string,
  glowCol: string
) {
  // Longsword + Arcane Tome fused hybrid: broad runed longsword with chained floating open grimoire!
  const b = makeRamp(bladeCol);
  const tm = makeRamp(tomeCol);
  const tr = makeRamp(trimCol);
  const gl = makeRamp(glowCol);
  // Longsword pommel & grip
  pc.line(3, 21, 8, 16, tr.dark, 2);
  pc.px(3, 21, tr.glint);
  // Ornate asymmetric crossguard
  pc.line(5, 13, 11, 19, tr.mid, 2);
  pc.px(8, 16, gl.glint);
  // Broad fuller longsword blade
  pc.shadedPoly(
    [
      [7, 14],
      [18, 3],
      [21, 2],
      [21, 5],
      [10, 17]
    ],
    b
  );
  pc.line(9, 15, 19, 5, gl.light, 1);
  pc.px(20, 4, '#ffffff');
  // Floating open Arcane Tome bound beside the crossguard (bottom-right quadrant)
  pc.shadedRect(13, 14, 9, 7, tm);
  pc.shadedRect(14, 15, 3, 5, makeRamp('#f8fafc'));
  pc.shadedRect(18, 15, 3, 5, makeRamp('#e2e8f0'));
  pc.vline(17, 14, 7, tr.mid);
  pc.px(15, 16, gl.mid);
  pc.px(19, 17, gl.mid);
  pc.px(15, 18, gl.light);
  // Golden tether link from guard to floating tome
  pc.px(11, 16, tr.glint);
  pc.px(12, 16, gl.light);
  pc.sparkle(17, 12, '#ffffff', gl.mid);
}

function drawPixelStaffblade(
  pc: PixelCanvas,
  bladeCol: string,
  shaftCol: string,
  orbCol: string,
  glowCol: string
) {
  // Greatsword + Astrolabe Staff fused hybrid: colossal crystalline greatsword forged around an astrolabe orb cradle!
  const b = makeRamp(bladeCol);
  const s = makeRamp(shaftCol);
  const o = makeRamp(orbCol);
  const gl = makeRamp(glowCol);
  // Long staff-haft (bottom-left)
  pc.line(2, 22, 9, 15, s.dark, 2);
  pc.line(3, 21, 8, 16, s.light, 1);
  pc.px(2, 22, gl.glint);
  // Astrolabe ring crossguard with levitating arcane orb at its heart
  pc.circle(10, 14, 4.1, s.light);
  pc.circle(10, 14, 2.7, '#090b14');
  pc.shadedEllipse(10, 14, 2.2, 2.2, o);
  pc.px(9, 13, '#ffffff');
  // Massive twin-edged greatsword blade erupting from the astrolabe cradle
  pc.shadedPoly(
    [
      [10, 10],
      [19, 2],
      [22, 2],
      [22, 5],
      [14, 14]
    ],
    b
  );
  // Glowing starlight edge & fuller spine
  pc.line(12, 12, 20, 4, gl.glint, 1);
  pc.px(21, 3, '#ffffff');
  pc.sparkle(20, 4, '#ffffff', gl.light);
  pc.sparkle(10, 14, '#ffffff', o.glint);
}

function drawPixelCatalystMaul(
  pc: PixelCanvas,
  headCol: string,
  shaftCol: string,
  coreCol: string,
  glowCol: string
) {
  // Greathammer + Arcane Catalyst fused hybrid: split heavy maul cheeks caging a pulsing levitating catalyst core!
  const h = makeRamp(headCol);
  const s = makeRamp(shaftCol);
  const c = makeRamp(coreCol);
  const gl = makeRamp(glowCol);
  // Reinforced heavy shaft
  pc.line(3, 21, 13, 11, s.dark, 2);
  pc.line(4, 20, 12, 12, s.light, 1);
  pc.px(3, 21, gl.glint);
  // Upper heavy impact cheek
  pc.shadedPoly(
    [
      [9, 4],
      [14, 2],
      [18, 6],
      [13, 8]
    ],
    h
  );
  // Lower heavy impact cheek
  pc.shadedPoly(
    [
      [16, 11],
      [21, 9],
      [22, 14],
      [17, 16]
    ],
    h
  );
  // Outer brass cage struts binding the split cheeks
  pc.line(10, 6, 16, 13, s.glint, 1);
  pc.line(17, 5, 21, 11, s.glint, 1);
  // Pulsing levitating Arcane Catalyst Core caged between the cheeks!
  pc.shadedEllipse(16, 9, 3.3, 3.3, c);
  pc.circle(16, 9, 1.6, '#ffffff');
  pc.sparkle(16, 9, '#ffffff', gl.light);
  pc.px(11, 5, gl.glint);
  pc.px(20, 12, gl.glint);
}

function drawPixelSpellSigil(
  pc: PixelCanvas,
  rimCol: string,
  bodyCol: string,
  runeCol: string,
  glowCol: string
) {
  // Ornate octagonal/diamond floating Arcane Conduit Sigil offhand
  const r = makeRamp(rimCol);
  const b = makeRamp(bodyCol);
  const rn = makeRamp(runeCol);
  const gl = makeRamp(glowCol);
  // Outer faceted diamond frame
  pc.shadedPoly(
    [
      [12, 2],
      [20, 8],
      [20, 16],
      [12, 22],
      [4, 16],
      [4, 8]
    ],
    r
  );
  // Inner mystic reservoir plate
  pc.shadedPoly(
    [
      [12, 4],
      [18, 9],
      [18, 15],
      [12, 20],
      [6, 15],
      [6, 9]
    ],
    b
  );
  // Inscribed cross-rune & concentric arcane ring
  pc.vline(12, 6, 12, rn.light);
  pc.hline(8, 12, 8, rn.light);
  pc.line(9, 9, 15, 15, gl.mid, 1);
  pc.line(15, 9, 9, 15, gl.mid, 1);
  // Central prism gem
  pc.shadedEllipse(12, 12, 2.6, 2.6, gl);
  pc.px(11, 11, '#ffffff');
  pc.sparkle(12, 12, '#ffffff', rn.glint);
}

/* ============================================================================
   EXPORTED TERRARIA PIXEL-ART BASE_SVG & UNIQUE_SVG MAPS (LAZY-BUILT ONCE!)
   ============================================================================ */
let _baseCache: Record<string, string> | null = null;
let _uniqueCache: Record<string, string> | null = null;

export function getPixelBaseSVGs(): Record<string, string> {
  if (_baseCache) return _baseCache;
  _baseCache = {
    // Warrior / Melee
    shortsword: makePixelIcon((pc) => drawPixelSword(pc, '#9aa8cc', '#eef4ff', '#f2c14e', '#6e472b', false, false)),
    sword: makePixelIcon((pc) => drawPixelSword(pc, '#8fa3cf', '#7fe0ff', '#f2c14e', '#6e472b', false, false)),
    longsword: makePixelIcon((pc) => drawPixelSword(pc, '#7f93c4', '#ffffff', '#e5a935', '#5e3a22', true, false)),
    greatsword: makePixelIcon((pc) => drawPixelSword(pc, '#6d82b8', '#ffe066', '#f2c14e', '#54331e', true, true)),
    hammer: makePixelIcon((pc) => drawPixelHammer(pc, '#707ea6', '#f2c14e', '#ff7a3d')),
    // Thief Weapons
    dagger: makePixelIcon((pc) => drawPixelDagger(pc, '#b8c4e0', '#64748b', '#34d399', false, false)),
    stiletto: makePixelIcon((pc) => drawPixelDagger(pc, '#dce6ff', '#f2c14e', '#7fe0ff', false, false)),
    kris: makePixelIcon((pc) => drawPixelDagger(pc, '#5eead4', '#f2c14e', '#f472b6', true, false)),
    kukri: makePixelIcon((pc) => drawPixelDagger(pc, '#9fb0d6', '#f2c14e', '#ffe066', false, true)),
    scimitar: makePixelIcon((pc) => drawPixelDagger(pc, '#b8c8e8', '#f2c14e', '#f472b6', false, true)),
    cutlass: makePixelIcon((pc) => drawPixelDagger(pc, '#cbd5e1', '#f2c14e', '#ff9a47', false, true)),
    hand_crossbow: makePixelIcon((pc) => drawPixelCrossbow(pc, '#7d4f2f', '#9aa8c7', '#ffe066', false)),
    heavy_crossbow: makePixelIcon((pc) => drawPixelCrossbow(pc, '#664028', '#707ea6', '#ff9a47', false)),
    repeater_crossbow: makePixelIcon((pc) => drawPixelCrossbow(pc, '#475569', '#38bdf8', '#ffe066', true)),
    // Ranger
    shortbow: makePixelIcon((pc) => drawPixelBow(pc, '#c48a54', '#f2c14e', '#eef4ff', false)),
    bow: makePixelIcon((pc) => drawPixelBow(pc, '#8f5b32', '#54d17a', '#a8f288', false)),
    heavybow: makePixelIcon((pc) => drawPixelBow(pc, '#6d7aa0', '#f2c14e', '#ffe066', true)),
    quiver: makePixelIcon((pc) => drawPixelQuiver(pc, '#7d4f2f', '#f2c14e', '#ff5d6c')),
    // Mage
    wand: makePixelIcon((pc) => drawPixelStaff(pc, '#9e673d', '#7fe0ff', '#f2c14e', true)),
    staff: makePixelIcon((pc) => drawPixelStaff(pc, '#7d4f2f', '#a855f7', '#f2c14e', false)),
    focus: makePixelIcon((pc) => drawPixelBook(pc, '#4c307d', '#f2c14e', '#7fe0ff')),
    // Warrior Plate, Shield & Bucklers
    shield: makePixelIcon((pc) => drawPixelShield(pc, '#5d6991', '#f2c14e', '#ffe066')),
    buckler: makePixelIcon((pc) => drawPixelBuckler(pc, '#94a3b8', '#475569', '#e2e8f0', 'iron')),
    buckler_spiked: makePixelIcon((pc) => drawPixelBuckler(pc, '#cbd5e1', '#5c3d46', '#ff9a47', 'spiked')),
    buckler_runed: makePixelIcon((pc) => drawPixelBuckler(pc, '#67e8f9', '#24355c', '#a855f7', 'runed')),
    buckler_gilded: makePixelIcon((pc) => drawPixelBuckler(pc, '#f2c14e', '#3b4a72', '#ffe066', 'gilded')),
    helm: makePixelIcon((pc) => drawPixelHelm(pc, '#7b89b0', '#f2c14e', '#ff5d6c', 'great')),
    armor: makePixelIcon((pc) => drawPixelArmor(pc, '#637199', '#f2c14e', '#ffe066', 'plate')),
    gloves: makePixelIcon((pc) => drawPixelGloves(pc, '#6c799e', '#f2c14e', 'plate')),
    greaves: makePixelIcon((pc) => drawPixelGreaves(pc, '#637199', '#f2c14e', 'plate')),
    boots: makePixelIcon((pc) => drawPixelBoots(pc, '#6c799e', '#f2c14e', undefined, 'plate')),
    // Belts
    belt: makePixelIcon((pc) => drawPixelBelt(pc, '#7a4c2d', '#f2c14e')),
    belt_vanguard: makePixelIcon((pc) => drawPixelBelt(pc, '#5a678f', '#f2c14e', '#ff5d6c')),
    belt_stalker: makePixelIcon((pc) => drawPixelBelt(pc, '#294a38', '#54d17a', '#c48a54')),
    belt_arcanist: makePixelIcon((pc) => drawPixelBelt(pc, '#3b2b70', '#7fe0ff', '#f2c14e')),
    belt_shepherd: makePixelIcon((pc) => drawPixelBelt(pc, '#2c2440', '#9bf2ea', '#e2e8f0')),
    belt_cutthroat: makePixelIcon((pc) => drawPixelBelt(pc, '#1f2030', '#f472b6', '#4ade80')),
    // Jewelry & Flask
    amulet: makePixelIcon((pc) => drawPixelAmulet(pc, '#f2c14e', '#a855f7')),
    ring: makePixelIcon((pc) => drawPixelRing(pc, '#f2c14e', '#7fe0ff')),
    flask: makePixelIcon((pc) => drawPixelFlask(pc, '#ff5d6c')),
    // Pure ES Armor
    es_circlet: makePixelIcon((pc) => drawPixelHelm(pc, '#c98aff', '#f2c14e', '#7fe0ff', 'circlet')),
    es_vestment: makePixelIcon((pc) => drawPixelArmor(pc, '#2c2463', '#f2c14e', '#7fe0ff', 'robe')),
    es_silk: makePixelIcon((pc) => drawPixelGloves(pc, '#3a2d70', '#7fe0ff', 'silk')),
    greaves_es: makePixelIcon((pc) => drawPixelGreaves(pc, '#2c2463', '#7fe0ff', 'astral', '#c98aff')),
    es_slippers: makePixelIcon((pc) => drawPixelBoots(pc, '#3a2d70', '#7fe0ff', undefined, 'slippers')),
    // Pure Evasion Armor
    ev_hood: makePixelIcon((pc) => drawPixelHelm(pc, '#234534', '#54d17a', '#a8f288', 'hood')),
    ev_garb: makePixelIcon((pc) => drawPixelArmor(pc, '#244233', '#54d17a', '#ffe066', 'leather')),
    ev_wraps: makePixelIcon((pc) => drawPixelGloves(pc, '#5e3e28', '#54d17a', 'wraps')),
    greaves_ev: makePixelIcon((pc) => drawPixelGreaves(pc, '#244233', '#54d17a', 'stalker', '#a8f288')),
    ev_striders: makePixelIcon((pc) => drawPixelBoots(pc, '#2d4f3d', '#54d17a', '#a8f288', 'strider')),
    // Hybrids
    hy_ar_ev_helm: makePixelIcon((pc) => drawPixelHelm(pc, '#576378', '#f2c14e', '#54d17a', 'sallet')),
    hy_ar_ev_chest: makePixelIcon((pc) => drawPixelArmor(pc, '#5c4d3e', '#54d17a', '#a8f288', 'hybrid')),
    hy_ar_ev_gloves: makePixelIcon((pc) => drawPixelGloves(pc, '#5c5042', '#54d17a', 'brigandine')),
    greaves_hybrid: makePixelIcon((pc) => drawPixelGreaves(pc, '#5c4d3e', '#54d17a', 'brigandine', '#f2c14e')),
    hy_ar_ev_boots: makePixelIcon((pc) => drawPixelBoots(pc, '#5c5042', '#54d17a', undefined, 'brigandine')),
    hy_ar_es_helm: makePixelIcon((pc) => drawPixelHelm(pc, '#7383ab', '#f2c14e', '#7fe0ff', 'crown')),
    hy_ar_es_chest: makePixelIcon((pc) => drawPixelArmor(pc, '#6b7aa3', '#f2c14e', '#7fe0ff', 'saintplate')),
    hy_ar_es_gloves: makePixelIcon((pc) => drawPixelGloves(pc, '#6b7aa3', '#f2c14e', 'templar')),
    greaves_ar_es: makePixelIcon((pc) => drawPixelGreaves(pc, '#6b7aa3', '#f2c14e', 'templar', '#7fe0ff')),
    hy_ar_es_boots: makePixelIcon((pc) => drawPixelBoots(pc, '#6b7aa3', '#f2c14e', undefined, 'templar')),
    hy_ev_es_helm: makePixelIcon((pc) => drawPixelHelm(pc, '#201b3b', '#c98aff', '#7fe0ff', 'mask')),
    hy_ev_es_chest: makePixelIcon((pc) => drawPixelArmor(pc, '#1e223d', '#c98aff', '#7fe0ff', 'shadowcoat')),
    hy_ev_es_gloves: makePixelIcon((pc) => drawPixelGloves(pc, '#231f40', '#7fe0ff', 'mirage')),
    greaves_ev_es: makePixelIcon((pc) => drawPixelGreaves(pc, '#231f40', '#c98aff', 'mirage', '#7fe0ff')),
    hy_ev_es_boots: makePixelIcon((pc) => drawPixelBoots(pc, '#231f40', '#7fe0ff', undefined, 'mirage')),
    // Summoner Sceptres & Orbs
    sceptre_bone: makePixelIcon((pc) => drawPixelStaff(pc, '#cfc5ad', '#7fe0ff', '#eef4ff', false)),
    sceptre_prism: makePixelIcon((pc) => drawPixelStaff(pc, '#788eb8', '#7fe0ff', '#d9a8ff', false)),
    sceptre_storm: makePixelIcon((pc) => drawPixelStaff(pc, '#4f5f8c', '#ffe066', '#38bdf8', false)),
    sceptre_tallow: makePixelIcon((pc) => drawPixelStaff(pc, '#8a5a3c', '#ff7a3d', '#ffe066', false)),
    sceptre_hollow: makePixelIcon((pc) => drawPixelStaff(pc, '#3b2654', '#e056fd', '#9bf2ea', false)),
    ball_glass: makePixelIcon((pc) => drawPixelOrb(pc, '#132a40', '#38bdf8')),
    ball_ink: makePixelIcon((pc) => drawPixelOrb(pc, '#1a1230', '#c98aff')),
    ball_tallow: makePixelIcon((pc) => drawPixelOrb(pc, '#331d10', '#ff7a3d')),
    ball_abyss: makePixelIcon((pc) => drawPixelOrb(pc, '#0f081c', '#e056fd')),
    // Gunblades, Ammunition Offhands & Gunbreaker Belt
    pistolblade: makePixelIcon((pc) => drawPixelGunblade(pc, '#cbd5e1', '#475569', '#f59e0b', '#ffe066', 'pistol')),
    rifleblade: makePixelIcon((pc) => drawPixelGunblade(pc, '#93c5fd', '#334155', '#d97706', '#38bdf8', 'rifle')),
    shotgunblade: makePixelIcon((pc) => drawPixelGunblade(pc, '#f87171', '#3f3f46', '#f59e0b', '#ff7a3d', 'shotgun')),
    ammo_pouch: makePixelIcon((pc) => drawPixelAmmo(pc, '#5c3a21', '#eab308', '#fef08a')),
    ammo_incendiary: makePixelIcon((pc) => drawPixelAmmo(pc, '#4c1d1d', '#f59e0b', '#ff5d6c')),
    ammo_void: makePixelIcon((pc) => drawPixelAmmo(pc, '#241b3d', '#94a3b8', '#c084fc')),
    belt_gunbreaker: makePixelIcon((pc) => drawPixelBelt(pc, '#523420', '#f59e0b', '#ffe066')),
    katana: makePixelIcon((pc) => drawPixelKatana(pc, '#94a3b8', '#e0f2fe', '#f2c14e', '#1e3a8a', false)),
    // Spellblade Fused Weapons, Sigil Offhand & Belt
    wandblade: makePixelIcon((pc) => drawPixelWandblade(pc, '#a5b4fc', '#4c1d95', '#f2c14e', '#38bdf8')),
    tomeblade: makePixelIcon((pc) => drawPixelTomeblade(pc, '#93c5fd', '#3b1d6a', '#f2c14e', '#7fe0ff')),
    staffblade: makePixelIcon((pc) => drawPixelStaffblade(pc, '#c4b5fd', '#6d4c3d', '#38bdf8', '#e0f2fe')),
    catalyst_maul: makePixelIcon((pc) => drawPixelCatalystMaul(pc, '#64748b', '#92400e', '#a855f7', '#38bdf8')),
    spell_sigil: makePixelIcon((pc) => drawPixelSpellSigil(pc, '#f2c14e', '#1e1b4b', '#818cf8', '#38bdf8')),
    belt_spellblade: makePixelIcon((pc) => drawPixelBelt(pc, '#2e2256', '#818cf8', '#38bdf8'))
  };
  return _baseCache;
}

export function getPixelUniqueSVGs(): Record<string, string> {
  if (_uniqueCache) return _uniqueCache;
  _uniqueCache = {
    split: makePixelIcon((pc) => drawPixelBow(pc, '#c48a54', '#ffe066', '#54d17a', false)),
    viper: makePixelIcon((pc) => drawPixelSword(pc, '#54d17a', '#d9ff8f', '#3a415c', '#5e3b24', false, true)),
    spark: makePixelIcon((pc) => drawPixelStaff(pc, '#7c5c3e', '#7fe0ff', '#ffe066', true)),
    cinder: makePixelIcon((pc) => drawPixelBoots(pc, '#7d2820', '#ffe066', '#ff7a3d', 'plate')),
    miser: makePixelIcon((pc) => drawPixelRing(pc, '#f2c14e', '#ffe066')),
    pierce: makePixelIcon((pc) => drawPixelQuiver(pc, '#352a4f', '#b99cff', '#7fe0ff')),
    codex: makePixelIcon((pc) => drawPixelBook(pc, '#292459', '#7fe0ff', '#ffe066')),
    shatter: makePixelIcon((pc) => drawPixelSword(pc, '#38bdf8', '#ffffff', '#7fa8ff', '#2a3763', true, true)),
    alch: makePixelIcon((pc) => drawPixelBelt(pc, '#5e3e28', '#7fe0ff', '#ff5d6c')),
    mirror: makePixelIcon((pc) => drawPixelShield(pc, '#46658c', '#bdefff', '#ffffff')),
    last: makePixelIcon((pc) => drawPixelHelm(pc, '#b83244', '#ffe066', '#ff9aa8', 'crimson_crown')),
    dull: makePixelIcon((pc) => drawPixelGloves(pc, '#59627d', '#ffe066', 'templar')),
    rolls: makePixelIcon((pc) => drawPixelAmulet(pc, '#7fe0ff', '#d9a8ff')),
    echo: makePixelIcon((pc) => drawPixelRing(pc, '#7fe0ff', '#d9a8ff')),
    wave: makePixelIcon((pc) => drawPixelSword(pc, '#38bdf8', '#e0f2fe', '#f2c14e', '#4f3a2e', true, false)),
    plague: makePixelIcon((pc) => drawPixelBow(pc, '#4f8f5b', '#8ee05a', '#d9ff8f', false)),
    pyre: makePixelIcon((pc) => drawPixelStaff(pc, '#5e3328', '#ff7a3d', '#ffe066', false)),
    glass: makePixelIcon((pc) => drawPixelArmor(pc, '#9e2438', '#ff9aa8', '#ffe066', 'glass_plate')),
    sky: makePixelIcon((pc) => drawPixelGreaves(pc, '#6ec4eb', '#eef0f7', 'templar', '#7fe0ff')),
    hungry: makePixelIcon((pc) => drawPixelBelt(pc, '#5e1b26', '#ff5d6c', '#ff9a47')),
    spine: makePixelIcon((pc) => drawPixelStaff(pc, '#3c4570', '#d9a8ff', '#7fe0ff', false)),
    siege: makePixelIcon((pc) => drawPixelBow(pc, '#59627d', '#f2c14e', '#ff9a47', true)),
    tomb: makePixelIcon((pc) => drawPixelSword(pc, '#4f5670', '#7fe0ff', '#9aa3bf', '#262b3d', true, true)),
    world: makePixelIcon((pc) => drawPixelHammer(pc, '#5c3d2e', '#f2c14e', '#ff7a3d')),
    sunreaver: makePixelIcon((pc) => drawPixelSword(pc, '#ff5e1a', '#fff6a8', '#f2c14e', '#6e2323', true, true)),
    eclipsefeather: makePixelIcon((pc) => drawPixelBow(pc, '#7fe0ff', '#c084fc', '#ffe066', true)),
    unmaking: makePixelIcon((pc) => drawPixelStaff(pc, '#3c2654', '#e056fd', '#7fe0ff', false)),
    tempusfang: makePixelIcon((pc) => drawPixelSword(pc, '#ffe066', '#ffffff', '#7fe0ff', '#42588c', true, false)),
    saltmask: makePixelIcon((pc) => drawPixelHelm(pc, '#e8eef6', '#9be0ff', '#38bdf8', 'saltmask')),
    lensplate: makePixelIcon((pc) => drawPixelArmor(pc, '#2d4c7a', '#7fe0ff', '#d9a8ff', 'lensplate')),
    inkgrips: makePixelIcon((pc) => drawPixelGloves(pc, '#1f1b33', '#c98aff', 'mirage')),
    tallowboots: makePixelIcon((pc) => drawPixelBoots(pc, '#e6be7a', '#ff7a3d', '#ffe066', 'strider')),
    rustgreaves: makePixelIcon((pc) => drawPixelGreaves(pc, '#7a442d', '#ffe066', 'brigandine', '#ff9a47')),
    hushshield: makePixelIcon((pc) => drawPixelShield(pc, '#25293e', '#9be0ff', '#ffe066')),
    rainquiver: makePixelIcon((pc) => drawPixelQuiver(pc, '#264b6e', '#7fe0ff', '#ffe066')),
    cisterntome: makePixelIcon((pc) => drawPixelBook(pc, '#1a3456', '#9be0ff', '#ffe066')),
    pipering: makePixelIcon((pc) => drawPixelRing(pc, '#9be0ff', '#e056fd')),
    voidsignet: makePixelIcon((pc) => drawPixelRing(pc, '#e056fd', '#ffe066')),
    sevenpendant: makePixelIcon((pc) => drawPixelAmulet(pc, '#ffe066', '#7fe0ff')),
    cisternheart: makePixelIcon((pc) => drawPixelAmulet(pc, '#9be0ff', '#ff5d7a')),
    gleanersash: makePixelIcon((pc) => drawPixelBelt(pc, '#2c3e5e', '#ffe066', '#7fe0ff')),
    harborneedle: makePixelIcon((pc) => drawPixelDagger(pc, '#ffffff', '#ffe066', '#7fe0ff', false, false)),
    lensblade: makePixelIcon((pc) => drawPixelSword(pc, '#7fe0ff', '#ffffff', '#ffe066', '#334155', false, false)),
    archivequill: makePixelIcon((pc) => drawPixelStaff(pc, '#4c1d95', '#e056fd', '#ffe066', true)),
    wickbow: makePixelIcon((pc) => drawPixelBow(pc, '#ff7a3d', '#ffe066', '#ff5d6c', false)),
    cisterncleaver: makePixelIcon((pc) => drawPixelSword(pc, '#9be0ff', '#ffffff', '#ff9a47', '#2c3e5e', true, true)),
    // Thief & Crossbow Uniques
    alleycat_fang: makePixelIcon((pc) => drawPixelDagger(pc, '#a8f288', '#f2c14e', '#4ade80', false, false)),
    whisperneedle: makePixelIcon((pc) => drawPixelDagger(pc, '#e0f2fe', '#c084fc', '#7fe0ff', false, false)),
    nightshade_kris: makePixelIcon((pc) => drawPixelDagger(pc, '#4ade80', '#a855f7', '#d9f99d', true, false)),
    gravecarver_kukri: makePixelIcon((pc) => drawPixelDagger(pc, '#fb7185', '#f2c14e', '#ffe066', false, true)),
    saltwind_scimitar: makePixelIcon((pc) => drawPixelDagger(pc, '#7fe0ff', '#f2c14e', '#ffffff', false, true)),
    blackwake_cutlass: makePixelIcon((pc) => drawPixelDagger(pc, '#f59e0b', '#ffe066', '#fef3c7', false, true)),
    tidebreaker_sabre: makePixelIcon((pc) => drawPixelDagger(pc, '#38bdf8', '#f2c14e', '#e0f2fe', false, true)),
    smuggler_xbow: makePixelIcon((pc) => drawPixelCrossbow(pc, '#b45309', '#34d399', '#ffe066', false)),
    bastion_arbalest: makePixelIcon((pc) => drawPixelCrossbow(pc, '#94a3b8', '#f2c14e', '#ff5d6c', false)),
    clockwork_barrage: makePixelIcon((pc) => drawPixelCrossbow(pc, '#334155', '#fde047', '#7fe0ff', true)),
    skycleaver_ballista: makePixelIcon((pc) => drawPixelCrossbow(pc, '#475569', '#ff7a3d', '#ffe066', true)),
    smuggler_bandolier: makePixelIcon((pc) => drawPixelBelt(pc, '#272038', '#f472b6', '#4ade80')),
    // 4 Bespoke Unique Bucklers
    mirror_targe: makePixelIcon((pc) => drawPixelBuckler(pc, '#9be0ff', '#38bdf8', '#ffffff', 'mirror')),
    wardens_riposte: makePixelIcon((pc) => drawPixelBuckler(pc, '#f2c14e', '#7f1d1d', '#ffe066', 'wardens')),
    quicksilver_parrier: makePixelIcon((pc) => drawPixelBuckler(pc, '#e2e8f0', '#38bdf8', '#7fe0ff', 'quicksilver')),
    sunglass_rondache: makePixelIcon((pc) => drawPixelBuckler(pc, '#f59e0b', '#fb7185', '#fef08a', 'sunglass')),
    // Gunblade & Ammunition Uniques
    u_pistolblade_duelist: makePixelIcon((pc) => drawPixelGunblade(pc, '#f8fafc', '#94a3b8', '#f2c14e', '#7fe0ff', 'pistol')),
    u_rifleblade_rail: makePixelIcon((pc) => drawPixelGunblade(pc, '#7fe0ff', '#1e293b', '#e056fd', '#ffe066', 'rifle')),
    u_shotgunblade_1h: makePixelIcon((pc) => drawPixelGunblade(pc, '#ff7a3d', '#292524', '#f2c14e', '#fef08a', 'shotgun')),
    u_ammo_infinity: makePixelIcon((pc) => drawPixelAmmo(pc, '#1e1b4b', '#fbbf24', '#38bdf8')),
    u_gunblade_salvo: makePixelIcon((pc) => drawPixelGunblade(pc, '#fb7185', '#1f2937', '#ffe066', '#ff9a47', 'pistol')),
    u_gunblade_stormbreaker: makePixelIcon((pc) => drawPixelGunblade(pc, '#a5f3fc', '#1e3a8a', '#f2c14e', '#e0f2fe', 'rifle')),
    u_gunblade_hellfire: makePixelIcon((pc) => drawPixelGunblade(pc, '#ff5924', '#292524', '#fbbf24', '#fef08a', 'shotgun')),
    u_ammo_shrapnel_drum: makePixelIcon((pc) => drawPixelAmmo(pc, '#3f1d1d', '#f59e0b', '#ff9a47')),
    // 5 Cistern Raid-Exclusive Chase Uniques
    floodgate_breacher_gunblade: makePixelIcon((pc) => drawPixelGunblade(pc, '#38bdf8', '#0f293a', '#f2c14e', '#7dd3fc', 'shotgun')),
    abyssal_sovereign_blade: makePixelIcon((pc) => drawPixelSword(pc, '#0ea5e9', '#e0f2fe', '#f2c14e', '#0c2d48', true, true)),
    prism_chorus_crown: makePixelIcon((pc) => drawPixelHelm(pc, '#f2c14e', '#7fe0ff', '#f0abfc', 'prism_crown')),
    refraction_aegis: makePixelIcon((pc) => drawPixelShield(pc, '#67e8f9', '#c084fc', '#ffffff')),
    heart_of_the_cistern_amulet: makePixelIcon((pc) => drawPixelAmulet(pc, '#fbbf24', '#38bdf8')),
    // Secret Mythic Exotic Katana: YAMATO
    yamato: makePixelIcon((pc) => drawPixelKatana(pc, '#2e1065', '#fff0fa', '#ffd166', '#ff5cd6', true)),
    // 72 Bespoke Unique Sprites (Completes 100% Zero-Fallback Coverage Across All Uniques!)
    abyssal_gunblade: makePixelIcon((pc) => drawPixelGunblade(pc, '#38bdf8', '#1e1b4b', '#c084fc', '#e0f2fe', 'rifle')),
    aether_capacitor_belt: makePixelIcon((pc) => drawPixelBelt(pc, '#1e3a8a', '#7fe0ff', '#fde047')),
    ailment_loom_staff: makePixelIcon((pc) => drawPixelStaff(pc, '#2f3e2e', '#a3e635', '#e056fd', false)),
    architect_gauntlets: makePixelIcon((pc) => drawPixelGloves(pc, '#334155', '#fbbf24', 'templar')),
    archivist_crown: makePixelIcon((pc) => drawPixelHelm(pc, '#1e293b', '#c084fc', '#7fe0ff', 'prism_crown')),
    archmage_crown: makePixelIcon((pc) => drawPixelHelm(pc, '#1e3a8a', '#7fe0ff', '#fde047', 'prism_crown')),
    astral_slippers: makePixelIcon((pc) => drawPixelBoots(pc, '#312e81', '#e9d5ff', '#7fe0ff', 'strider')),
    bastion_greathelm: makePixelIcon((pc) => drawPixelHelm(pc, '#475569', '#f2c14e', '#ff9a47', 'crimson_crown')),
    blight_spindle_bow: makePixelIcon((pc) => drawPixelBow(pc, '#365314', '#a3e635', '#e056fd', false)),
    catalyst_velvet: makePixelIcon((pc) => drawPixelGloves(pc, '#4c1d95', '#f0abfc', 'mirage')),
    choir_rod: makePixelIcon((pc) => drawPixelStaff(pc, '#475569', '#7fe0ff', '#f0abfc', true)),
    choirmaster_signet: makePixelIcon((pc) => drawPixelRing(pc, '#fbbf24', '#38bdf8')),
    cinderwake_maul: makePixelIcon((pc) => drawPixelHammer(pc, '#451a03', '#ff7a3d', '#fde047')),
    cistern_grasp: makePixelIcon((pc) => drawPixelGloves(pc, '#0f293a', '#38bdf8', 'templar')),
    cistern_pendulum: makePixelIcon((pc) => drawPixelAmulet(pc, '#38bdf8', '#fbbf24')),
    citadel_plate: makePixelIcon((pc) => drawPixelArmor(pc, '#475569', '#f2c14e', '#e2e8f0', 'plate')),
    crusher_gauntlets: makePixelIcon((pc) => drawPixelGloves(pc, '#7f1d1d', '#fbbf24', 'templar')),
    dead_captain_coin: makePixelIcon((pc) => drawPixelAmulet(pc, '#f59e0b', '#fef08a')),
    drowned_king_helm: makePixelIcon((pc) => drawPixelHelm(pc, '#0c4a6e', '#7fe0ff', '#fbbf24', 'saltmask')),
    essence_ring: makePixelIcon((pc) => drawPixelRing(pc, '#38bdf8', '#c084fc')),
    galeweaver_bracers: makePixelIcon((pc) => drawPixelGloves(pc, '#0f766e', '#7be0c3', 'mirage')),
    grave_shepherd_mantle: makePixelIcon((pc) => drawPixelArmor(pc, '#1f2937', '#a3e635', '#c084fc', 'lensplate')),
    grim_ossuary: makePixelIcon((pc) => drawPixelStaff(pc, '#e2e8f0', '#94a3b8', '#a855f7', true)),
    guild_shadowcowl: makePixelIcon((pc) => drawPixelHelm(pc, '#18181b', '#a855f7', '#4ade80', 'saltmask')),
    heart_astrolabe: makePixelIcon((pc) => drawPixelAmulet(pc, '#c084fc', '#fde047')),
    heirloom_signet: makePixelIcon((pc) => drawPixelRing(pc, '#f2c14e', '#54d17a')),
    hollow_visage: makePixelIcon((pc) => drawPixelHelm(pc, '#312e81', '#e0f2fe', '#c084fc', 'saltmask')),
    infinite_echo_ring: makePixelIcon((pc) => drawPixelRing(pc, '#e056fd', '#7fe0ff')),
    ironwind_brig: makePixelIcon((pc) => drawPixelArmor(pc, '#334155', '#7be0c3', '#e2e8f0', 'plate')),
    leviathan_maul: makePixelIcon((pc) => drawPixelHammer(pc, '#0f293a', '#38bdf8', '#e0f2fe')),
    lotus_fang_dagger: makePixelIcon((pc) => drawPixelDagger(pc, '#c084fc', '#18181b', '#4ade80', true, false)),
    lucid_cowl: makePixelIcon((pc) => drawPixelHelm(pc, '#1e1b4b', '#67e8f9', '#f0abfc', 'prism_crown')),
    manaforged_repeater: makePixelIcon((pc) => drawPixelCrossbow(pc, '#1e3a8a', '#7fe0ff', '#f0abfc', true)),
    mirage_cowl: makePixelIcon((pc) => drawPixelHelm(pc, '#0e7490', '#e0f2fe', '#fde047', 'saltmask')),
    mirage_treads: makePixelIcon((pc) => drawPixelBoots(pc, '#0e7490', '#7fe0ff', '#fde047', 'strider')),
    nightstalker_cloak: makePixelIcon((pc) => drawPixelArmor(pc, '#18181b', '#4ade80', '#a855f7', 'glass_plate')),
    nomad_vest: makePixelIcon((pc) => drawPixelArmor(pc, '#92400e', '#fbbf24', '#fef08a', 'plate')),
    nyx_eclipse_shroud: makePixelIcon((pc) => drawPixelArmor(pc, '#1e1b4b', '#e056fd', '#fde047', 'lensplate')),
    obsidian_quiver: makePixelIcon((pc) => drawPixelQuiver(pc, '#18181b', '#c084fc', '#ff5d6c')),
    oracle_chalice: makePixelIcon((pc) => drawPixelOrb(pc, '#fbbf24', '#7fe0ff')),
    orb_echoes: makePixelIcon((pc) => drawPixelOrb(pc, '#6366f1', '#7fe0ff')),
    ossuary_shepherd: makePixelIcon((pc) => drawPixelStaff(pc, '#cbd5e1', '#8ee05a', '#e2e8f0', true)),
    perpetual_sparks_ring: makePixelIcon((pc) => drawPixelRing(pc, '#facc15', '#7fe0ff')),
    prism_catalyst: makePixelIcon((pc) => drawPixelAmulet(pc, '#7fe0ff', '#e056fd')),
    prism_refract_focus: makePixelIcon((pc) => drawPixelBook(pc, '#1e3a8a', '#e056fd', '#7fe0ff')),
    quickfinger_gloves: makePixelIcon((pc) => drawPixelGloves(pc, '#1e293b', '#fde047', 'mirage')),
    quiet_heart: makePixelIcon((pc) => drawPixelOrb(pc, '#0c4a6e', '#9be0ff')),
    quill_blade: makePixelIcon((pc) => drawPixelDagger(pc, '#fef3c7', '#60a5fa', '#fbbf24', false, false)),
    rainpiercer: makePixelIcon((pc) => drawPixelBow(pc, '#0c4a6e', '#7fe0ff', '#e0f2fe', true)),
    saltbreaker: makePixelIcon((pc) => drawPixelSword(pc, '#cbd5e1', '#38bdf8', '#f2c14e', '#1e293b', true, false)),
    sanguine_grimoire: makePixelIcon((pc) => drawPixelBook(pc, '#581c87', '#ff5d7a', '#fde047')),
    seventh_shroud: makePixelIcon((pc) => drawPixelArmor(pc, '#0f172a', '#7fe0ff', '#e9d5ff', 'lensplate')),
    silent_step_ring: makePixelIcon((pc) => drawPixelRing(pc, '#64748b', '#4ade80')),
    soulstep: makePixelIcon((pc) => drawPixelBoots(pc, '#312e81', '#a5f3fc', '#c084fc', 'strider')),
    sovereign_sceptre: makePixelIcon((pc) => drawPixelStaff(pc, '#4c1d95', '#fbbf24', '#f0abfc', true)),
    sparkbrand_wand: makePixelIcon((pc) => drawPixelStaff(pc, '#1e293b', '#facc15', '#7fe0ff', true)),
    spillway_staff: makePixelIcon((pc) => drawPixelStaff(pc, '#0e4a66', '#38bdf8', '#fde047', false)),
    starfall_longbow: makePixelIcon((pc) => drawPixelBow(pc, '#1e1b4b', '#fde047', '#c084fc', true)),
    starweave_robes: makePixelIcon((pc) => drawPixelArmor(pc, '#1e3a8a', '#fde047', '#7fe0ff', 'lensplate')),
    storm_conduit_wand: makePixelIcon((pc) => drawPixelStaff(pc, '#312e81', '#fde047', '#38bdf8', true)),
    strider_treads: makePixelIcon((pc) => drawPixelBoots(pc, '#15803d', '#fbbf24', '#7be0c3', 'strider')),
    tectonic_worldbreaker: makePixelIcon((pc) => drawPixelHammer(pc, '#7c2d12', '#f59e0b', '#ff5233')),
    tempest_recurve: makePixelIcon((pc) => drawPixelBow(pc, '#0284c7', '#fde047', '#e0f2fe', false)),
    tempest_scimitar: makePixelIcon((pc) => drawPixelDagger(pc, '#7be0c3', '#fde047', '#ffffff', false, true)),
    thalassar_bulwark: makePixelIcon((pc) => drawPixelShield(pc, '#0c4a6e', '#7fe0ff', '#fbbf24')),
    triggerheart_sabre: makePixelIcon((pc) => drawPixelSword(pc, '#fb7185', '#fef08a', '#94a3b8', '#4c1d1d', false, false)),
    vaultbreaker_greaves: makePixelIcon((pc) => drawPixelGreaves(pc, '#0e7490', '#e0f2fe', 'brigandine', '#7be0c3')),
    venomneedle_bow: makePixelIcon((pc) => drawPixelBow(pc, '#14532d', '#4ade80', '#d9f99d', false)),
    vespera_mirror_edge: makePixelIcon((pc) => drawPixelSword(pc, '#e0f2fe', '#c084fc', '#38bdf8', '#1e293b', false, true)),
    wick_crozier: makePixelIcon((pc) => drawPixelStaff(pc, '#7c2d12', '#ff7a3d', '#fef08a', true)),
    wright_aegis: makePixelIcon((pc) => drawPixelArmor(pc, '#44403c', '#f2c14e', '#7fe0ff', 'plate')),
    zephyrskin: makePixelIcon((pc) => drawPixelArmor(pc, '#0f766e', '#a5f3fc', '#fde047', 'glass_plate')),
    // 8 New Elemental-Build Uniques
    cinderheart_blade: makePixelIcon((pc) => drawPixelSword(pc, '#ff5233', '#fff3b0', '#f59e0b', '#7c2d12', false, true)),
    glacier_spire: makePixelIcon((pc) => drawPixelStaff(pc, '#155e75', '#7fe0ff', '#ffffff', false)),
    storm_arc_baton: makePixelIcon((pc) => drawPixelStaff(pc, '#334155', '#facc15', '#ffffff', true)),
    void_mirror_kris: makePixelIcon((pc) => drawPixelDagger(pc, '#a855f7', '#0f172a', '#f0abfc', true, false)),
    rift_tide_bow: makePixelIcon((pc) => drawPixelBow(pc, '#4a044e', '#e056fd', '#8ee05a', true)),
    triune_prism_codex: makePixelIcon((pc) => drawPixelBook(pc, '#0f172a', '#ff7a3d', '#7fe0ff')),
    five_flames_ring: makePixelIcon((pc) => drawPixelRing(pc, '#ff7a3d', '#fde047')),
    astral_spectrum_torc: makePixelIcon((pc) => drawPixelAmulet(pc, '#e056fd', '#fde047')),
    // 14 Bespoke Spellblade Uniques
    sb_whisper_spark: makePixelIcon((pc) => drawPixelWandblade(pc, '#e0f2fe', '#1e3a8a', '#facc15', '#38bdf8')),
    sb_ember_stiletto: makePixelIcon((pc) => drawPixelWandblade(pc, '#ff7a3d', '#450a0a', '#fbbf24', '#fef08a')),
    sb_chronofang: makePixelIcon((pc) => drawPixelWandblade(pc, '#5eead4', '#134e4a', '#fde047', '#e0f2fe')),
    sb_grimoire_oath: makePixelIcon((pc) => drawPixelTomeblade(pc, '#c084fc', '#581c87', '#fbbf24', '#f472b6')),
    sb_frost_codex: makePixelIcon((pc) => drawPixelTomeblade(pc, '#bae6fd', '#0c4a6e', '#e2e8f0', '#7fe0ff')),
    sb_archivist_folio: makePixelIcon((pc) => drawPixelTomeblade(pc, '#fde68a', '#1e1b4b', '#f59e0b', '#c084fc')),
    sb_solstice_glaive: makePixelIcon((pc) => drawPixelStaffblade(pc, '#fb923c', '#7c2d12', '#fef08a', '#38bdf8')),
    sb_tempest_astrolabe: makePixelIcon((pc) => drawPixelStaffblade(pc, '#67e8f9', '#1e3a8a', '#facc15', '#e0f2fe')),
    sb_celestial_horizon: makePixelIcon((pc) => drawPixelStaffblade(pc, '#a855f7', '#0f172a', '#e0f2fe', '#f0abfc')),
    sb_singularity_maul: makePixelIcon((pc) => drawPixelCatalystMaul(pc, '#312e81', '#1e1b4b', '#e056fd', '#7fe0ff')),
    sb_volcanic_reactor: makePixelIcon((pc) => drawPixelCatalystMaul(pc, '#7f1d1d', '#451a03', '#ff5233', '#fde047')),
    sb_cistern_monolith: makePixelIcon((pc) => drawPixelCatalystMaul(pc, '#0f293a', '#d97706', '#38bdf8', '#fef08a')),
    sb_aether_sigil: makePixelIcon((pc) => drawPixelSpellSigil(pc, '#7fe0ff', '#1e1b4b', '#e056fd', '#ffffff')),
    sb_runemantle: makePixelIcon((pc) => drawPixelArmor(pc, '#312e81', '#fbbf24', '#7fe0ff', 'saintplate'))
  };
  return _uniqueCache;
}

/**
 * Renders 10 distinct Terraria/PoE-grade 24x24 pixel-art Flask silhouettes
 * (ornate glass vessels, bubbling elixirs, brass collars, corks & specular glints!).
 */
const _flaskSvgCache: Record<string, string> = {};

function paintDetailedFlask(pc: PixelCanvas, kind: string) {
  const cork = makeRamp('#b57d46');
  const glass = makeRamp('#8ba8cf');
  const gold = makeRamp('#f2c14e');
  const silver = makeRamp('#cbd5e1');

  if (kind === 'quicksilver') {
    // Sleek Tall Winged Mercury Teardrop Phial
    const liq = makeRamp('#4cc9f0');
    pc.shadedRect(10, 2, 4, 3, cork);
    pc.shadedRect(9, 5, 6, 3, silver);
    pc.shadedPoly([[12, 7], [17, 15], [16, 21], [8, 21], [7, 15]], glass);
    pc.shadedPoly([[12, 10], [16, 16], [15, 20], [9, 20], [8, 16]], liq);
    // Tiny speed wings on collar!
    pc.shadedPoly([[9, 7], [4, 4], [7, 10]], silver);
    pc.shadedPoly([[15, 7], [20, 4], [17, 10]], silver);
    pc.px(10, 14, '#ffffff');
    pc.px(11, 17, '#e0f7ff');
  } else if (kind === 'granite') {
    // Heavy Square Iron-Banded Stone Fortress Bottle
    const liq = makeRamp('#94a3b8');
    pc.shadedRect(10, 2, 4, 3, cork);
    pc.shadedRect(8, 5, 8, 3, makeRamp('#57627d'));
    pc.shadedRect(6, 9, 12, 12, glass);
    pc.shadedRect(7, 11, 10, 9, liq);
    pc.hline(6, 10, 12, '#475569');
    pc.hline(6, 19, 12, '#475569');
    pc.px(8, 12, '#ffffff');
    pc.px(14, 15, '#e2e8f0');
  } else if (kind === 'diamond') {
    // Faceted Diamond-Cut Golden Crystal Decanter
    const liq = makeRamp('#ffe066');
    pc.shadedRect(10, 2, 4, 3, gold);
    pc.shadedPoly([[12, 6], [19, 13], [12, 21], [5, 13]], glass);
    pc.shadedPoly([[12, 8], [17, 13], [12, 19], [7, 13]], liq);
    pc.sparkle(11, 12, '#ffffff');
  } else if (kind === 'bismuth') {
    // Hexagonal Prismatic Rainbow-Shimmer Alchemical Flask
    const liq = makeRamp('#54d17a');
    pc.shadedRect(10, 2, 4, 3, cork);
    pc.shadedRect(9, 5, 6, 3, gold);
    pc.shadedPoly([[9, 8], [15, 8], [19, 14], [16, 21], [8, 21], [5, 14]], glass);
    pc.shadedPoly([[8, 12], [16, 12], [18, 15], [15, 20], [9, 20], [6, 15]], liq);
    pc.hline(7, 14, 10, '#7fe0ff');
    pc.hline(8, 17, 8, '#e056fd');
    pc.px(9, 13, '#ffffff');
  } else if (kind === 'onslaught') {
    // Twin-Coil Stormbrew Lightning Ampoule
    const liq = makeRamp('#ff9a47');
    pc.shadedRect(10, 2, 4, 3, gold);
    pc.shadedEllipse(12, 14, 7, 7, glass);
    pc.shadedEllipse(12, 15, 6, 5, liq);
    // Lightning bolt emblem glowing inside
    pc.line(13, 10, 10, 15, '#ffffff', 1);
    pc.line(10, 15, 14, 15, '#ffe066', 1);
    pc.line(14, 15, 11, 19, '#ffffff', 1);
    pc.shadedRect(4, 12, 2, 5, gold);
    pc.shadedRect(18, 12, 2, 5, gold);
  } else if (kind === 'sulphur') {
    // Squat Alchemical Crucible Bomb-Flask with Glowing Embers
    const liq = makeRamp('#ff6b2b');
    pc.shadedRect(9, 3, 6, 3, cork);
    pc.shadedRect(8, 6, 8, 3, gold);
    pc.shadedEllipse(12, 15, 8, 6, glass);
    pc.shadedEllipse(12, 16, 7, 5, liq);
    pc.rect(8, 13, 8, 2, '#ffe066');
    pc.sparkle(12, 15, '#ffffff');
  } else if (kind === 'amethyst') {
    // Skull-Crowned Violet Antivenom Apothecary Vial
    const liq = makeRamp('#c026d3');
    pc.shadedEllipse(12, 4, 3, 3, makeRamp('#e2e8f0')); // skull stopper!
    pc.px(11, 4, '#090b14');
    pc.px(13, 4, '#090b14');
    pc.shadedRect(9, 7, 6, 2, silver);
    pc.shadedPoly([[9, 9], [15, 9], [18, 15], [16, 21], [8, 21], [6, 15]], glass);
    pc.shadedPoly([[8, 13], [16, 13], [17, 16], [15, 20], [9, 20], [7, 16]], liq);
    pc.px(10, 15, '#f5d0fe');
    pc.px(13, 17, '#ffffff');
  } else if (kind === 'siphoning') {
    // Chalice-Necked Sanguine Blood-Leech Phial with Crimson Filigree
    const liq = makeRamp('#e11d48');
    pc.shadedRect(10, 2, 4, 3, gold);
    pc.shadedPoly([[8, 5], [16, 5], [14, 9], [10, 9]], gold);
    pc.shadedPoly([[10, 9], [14, 9], [18, 14], [14, 21], [10, 21], [6, 14]], glass);
    pc.shadedPoly([[8, 13], [16, 13], [17, 15], [13, 20], [11, 20], [7, 15]], liq);
    pc.px(10, 14, '#fda4af');
    pc.px(12, 17, '#ffffff');
  } else if (kind === 'aether') {
    // Celestial Star-Etched Arcane Aether Decanter
    const liq = makeRamp('#3b82f6');
    pc.shadedRect(10, 2, 4, 3, gold);
    pc.shadedRect(8, 5, 8, 3, gold);
    pc.shadedEllipse(12, 15, 7, 7, glass);
    pc.shadedEllipse(12, 15, 6, 6, liq);
    pc.sparkle(12, 15, '#ffffff', '#7fe0ff');
  } else if (kind === 'mana') {
    // Ornate Faceted Sapphire Mana Flask with Silver Collar & Glowing Arcane Bubbles
    const liq = makeRamp('#2563eb');
    pc.shadedRect(10, 2, 4, 3, cork);
    pc.shadedRect(8, 5, 8, 3, silver);
    pc.shadedRect(10, 8, 4, 2, glass);
    pc.shadedPoly([[9, 10], [15, 10], [19, 15], [16, 21], [8, 21], [5, 15]], glass);
    pc.shadedPoly([[8, 13], [16, 13], [18, 15], [15, 20], [9, 20], [6, 15]], liq);
    pc.hline(8, 13, 8, '#93c5fd');
    pc.px(10, 15, '#ffffff');
    pc.px(14, 17, '#7fe0ff');
    pc.px(12, 18, '#dbeafe');
  } else {
    // Classic Terraria / PoE Ornate Round Crimson Life Potion with Gold Collar & Bubbles!
    const liq = makeRamp('#e63946');
    pc.shadedRect(10, 2, 4, 3, cork);
    pc.shadedRect(8, 5, 8, 3, gold);
    pc.shadedRect(10, 8, 4, 2, glass);
    pc.shadedEllipse(12, 15, 7, 6, glass);
    pc.shadedEllipse(12, 16, 6, 5, liq);
    pc.hline(7, 13, 10, '#ff8fa3');
    pc.px(9, 15, '#ffffff');
    pc.px(14, 17, '#ffb3c1');
    pc.px(11, 18, '#ffd6de');
  }
}

export function getPixelFlaskSVG(kind: string, px = 22): string {
  const k = kind || 'life';
  if (!_flaskSvgCache[k]) {
    _flaskSvgCache[k] = makePixelIcon((pc) => paintDetailedFlask(pc, k));
  }
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" shape-rendering="crispEdges" style="pointer-events:none;display:block;position:relative;z-index:1;image-rendering:pixelated">${_flaskSvgCache[k]}</svg>`;
}

/**
 * Draws a crisp pixel-art mini Flask inside a 17x17 gameplay HUD flask slot,
 * tinted to the flask's true liquid color and dynamic fill level!
 */
export function drawHudFlaskPixelIcon(
  g: CanvasRenderingContext2D,
  kind: string,
  fillFrac: number,
  x: number,
  y: number,
  ready: boolean
) {
  const fillStep = Math.max(0, Math.min(5, Math.round(fillFrac * 5)));
  const key = `hud_flask_${kind}_${fillStep}_${ready ? 1 : 0}`;
  const spr = getCachedSprite(key, 24, 24, (pc) => {
    paintDetailedFlask(pc, kind);
    // Darken empty top portion of bottle when partially drained!
    if (fillStep < 5) {
      const cutY = 20 - fillStep * 2;
      for (let py = 9; py < cutY; py++) {
        for (let px0 = 5; px0 < 19; px0++) {
          const cur = pc.getPx(px0, py);
          if (cur && cur !== '#090b14' && cur !== '#f2c14e') {
            pc.px(px0, py, '#1b2236');
          }
        }
      }
    }
    pc.applyPixelBevel(0.15);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, spr, x + 8.5, y + 8.5, 0.62, false, 0.5, 0.5);
}

/**
 * Crisp 24x24 pixel-art Astrolabe icon for the Endgame Atlas & Satchel!
 */
export function getPixelAstrolabeSVG(col: string, tier: number, tierCol: string, isUnique: boolean, px = 26): string {
  const key = `ast_${col}_${isUnique ? 1 : 0}`;
  if (!_flaskSvgCache[key]) {
    _flaskSvgCache[key] = makePixelIcon((pc) => {
      const r = makeRamp(col);
      const gold = makeRamp('#f2c14e');
      const cx = 12;
      const cy = 12;
      // Outer brass/astral astrolabe ring
      pc.shadedEllipse(cx, cy, 9, 9, r);
      for (let y = cy - 6; y <= cy + 6; y++) {
        for (let x = cx - 6; x <= cx + 6; x++) {
          if ((x - cx) * (x - cx) + (y - cy) * (y - cy) < 36) pc.px(x, y, '#0e1322');
        }
      }
      // Crossed meridian arcs & inner starry core
      pc.hline(4, cy, 16, r.mid);
      pc.vline(cx, 4, 16, r.mid);
      pc.line(6, 6, 18, 18, gold.dark, 1);
      pc.line(18, 6, 6, 18, gold.dark, 1);
      pc.shadedEllipse(cx, cy, 3, 3, isUnique ? makeRamp('#ffffff') : gold);
      pc.sparkle(cx, cy, '#ffffff', r.glint);
    });
  }
  return (
    `<svg viewBox="0 0 24 24" width="${px}" height="${px}" shape-rendering="crispEdges" style="display:block;pointer-events:none;image-rendering:pixelated">` +
    _flaskSvgCache[key] +
    `<rect x="13" y="14" width="11" height="9" fill="#090b14" stroke="${tierCol}" stroke-width="1"/>` +
    `<text x="18.5" y="20.5" font-size="6.8" font-weight="bold" text-anchor="middle" fill="${tierCol}" font-family="monospace">${tier}</text>` +
    `</svg>`
  );
}

/**
 * Crisp 24x24 pixel-art Pinnacle Boss Key icon!
 */
export function getPixelPinnacleKeySVG(keyId: string, col: string, px = 24): string {
  const k = `pkey_${keyId}_${col}`;
  if (!_flaskSvgCache[k]) {
    _flaskSvgCache[k] = makePixelIcon((pc) => {
      const r = makeRamp(col);
      const gold = makeRamp('#f2c14e');
      // Ornate jeweled key bow (top ring)
      pc.shadedEllipse(12, 7, 5, 5, r);
      pc.circle(12, 7, 2, '#090b14');
      pc.sparkle(12, 3, '#ffffff', r.glint);
      // Key shaft
      pc.shadedRect(10, 11, 4, 11, gold);
      // Intricate key teeth
      pc.shadedRect(14, 15, 5, 2, r);
      pc.shadedRect(14, 19, 4, 2, gold);
      pc.shadedRect(7, 13, 3, 2, gold);
    });
  }
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" shape-rendering="crispEdges" style="display:block;pointer-events:none;image-rendering:pixelated">${_flaskSvgCache[k]}</svg>`;
}

/**
 * Draws a crisp bobbing 24x24 pixel-art item icon on the ground (0.5 scale -> 12x12)
 * instead of a plain 8x8 colored square!
 */
export function drawGroundDropPixelIcon(
  g: CanvasRenderingContext2D,
  item: any,
  x: number,
  y: number,
  t: number
) {
  const rar = item?.rar || 0;
  const rc = ['#cbd5e1', '#54d17a', '#7fa8ff', '#ffe066', '#ff9a47', '#ff5cd6'][rar] || '#cbd5e1';
  const base = String(item?.base || 'ring');
  const uId = String(item?.u || '');
  const fKind = base === 'flask' ? String(item?.flaskKind || 'life') : '';
  const key = `drop_px_${base}_${uId}_${fKind}_${rar}`;

  const spr = getCachedSprite(key, 24, 24, (pc) => {
    if (uId === 'yamato' || base === 'katana') {
      drawPixelKatana(pc, uId === 'yamato' ? '#2e1065' : rc, '#fff0fa', '#ffd166', '#ff5cd6', uId === 'yamato');
    } else if (base === 'wandblade') {
      if (uId === 'sb_whisper_spark') drawPixelWandblade(pc, '#e0f2fe', '#1e3a8a', '#facc15', '#38bdf8');
      else if (uId === 'sb_ember_stiletto') drawPixelWandblade(pc, '#ff7a3d', '#450a0a', '#fbbf24', '#fef08a');
      else if (uId === 'sb_chronofang') drawPixelWandblade(pc, '#5eead4', '#134e4a', '#fde047', '#e0f2fe');
      else drawPixelWandblade(pc, rc, '#4c1d95', '#f2c14e', '#38bdf8');
    } else if (base === 'tomeblade') {
      if (uId === 'sb_grimoire_oath') drawPixelTomeblade(pc, '#c084fc', '#581c87', '#fbbf24', '#f472b6');
      else if (uId === 'sb_frost_codex') drawPixelTomeblade(pc, '#bae6fd', '#0c4a6e', '#e2e8f0', '#7fe0ff');
      else if (uId === 'sb_archivist_folio') drawPixelTomeblade(pc, '#fde68a', '#1e1b4b', '#f59e0b', '#c084fc');
      else drawPixelTomeblade(pc, rc, '#3b1d6a', '#f2c14e', '#7fe0ff');
    } else if (base === 'staffblade') {
      if (uId === 'sb_solstice_glaive') drawPixelStaffblade(pc, '#fb923c', '#7c2d12', '#fef08a', '#38bdf8');
      else if (uId === 'sb_tempest_astrolabe') drawPixelStaffblade(pc, '#67e8f9', '#1e3a8a', '#facc15', '#e0f2fe');
      else if (uId === 'sb_celestial_horizon') drawPixelStaffblade(pc, '#a855f7', '#0f172a', '#e0f2fe', '#f0abfc');
      else drawPixelStaffblade(pc, rc, '#6d4c3d', '#38bdf8', '#e0f2fe');
    } else if (base === 'catalyst_maul') {
      if (uId === 'sb_singularity_maul') drawPixelCatalystMaul(pc, '#312e81', '#1e1b4b', '#e056fd', '#7fe0ff');
      else if (uId === 'sb_volcanic_reactor') drawPixelCatalystMaul(pc, '#7f1d1d', '#451a03', '#ff5233', '#fde047');
      else if (uId === 'sb_cistern_monolith') drawPixelCatalystMaul(pc, '#0f293a', '#d97706', '#38bdf8', '#fef08a');
      else drawPixelCatalystMaul(pc, rc, '#92400e', '#a855f7', '#38bdf8');
    } else if (base === 'spell_sigil') {
      if (uId === 'sb_aether_sigil') drawPixelSpellSigil(pc, '#7fe0ff', '#1e1b4b', '#e056fd', '#ffffff');
      else drawPixelSpellSigil(pc, '#f2c14e', '#1e1b4b', rc, '#38bdf8');
    } else if (base === 'pistolblade' || base === 'rifleblade' || base === 'shotgunblade') {
      if (uId === 'floodgate_breacher_gunblade') drawPixelGunblade(pc, '#38bdf8', '#0f293a', '#f2c14e', '#7dd3fc', 'shotgun');
      else if (uId === 'u_pistolblade_duelist') drawPixelGunblade(pc, '#f8fafc', '#94a3b8', '#f2c14e', '#7fe0ff', 'pistol');
      else if (uId === 'u_rifleblade_rail') drawPixelGunblade(pc, '#7fe0ff', '#1e293b', '#e056fd', '#ffe066', 'rifle');
      else if (uId === 'u_shotgunblade_1h') drawPixelGunblade(pc, '#ff7a3d', '#292524', '#f2c14e', '#fef08a', 'shotgun');
      else if (uId === 'u_gunblade_salvo') drawPixelGunblade(pc, '#fb7185', '#1f2937', '#ffe066', '#ff9a47', 'pistol');
      else if (uId === 'u_gunblade_stormbreaker') drawPixelGunblade(pc, '#a5f3fc', '#1e3a8a', '#f2c14e', '#e0f2fe', 'rifle');
      else if (uId === 'u_gunblade_hellfire') drawPixelGunblade(pc, '#ff5924', '#292524', '#fbbf24', '#fef08a', 'shotgun');
      else if (base === 'pistolblade') drawPixelGunblade(pc, rc, '#475569', '#f59e0b', '#ffe066', 'pistol');
      else if (base === 'rifleblade') drawPixelGunblade(pc, rc, '#334155', '#d97706', '#38bdf8', 'rifle');
      else drawPixelGunblade(pc, rc, '#3f3f46', '#f59e0b', '#ff7a3d', 'shotgun');
    } else if (base.startsWith('ammo_')) {
      if (uId === 'u_ammo_infinity') drawPixelAmmo(pc, '#1e1b4b', '#fbbf24', '#38bdf8');
      else if (uId === 'u_ammo_shrapnel_drum') drawPixelAmmo(pc, '#3f1d1d', '#f59e0b', '#ff9a47');
      else if (base === 'ammo_incendiary') drawPixelAmmo(pc, '#4c1d1d', '#f59e0b', '#ff5d6c');
      else if (base === 'ammo_void') drawPixelAmmo(pc, '#241b3d', '#94a3b8', '#c084fc');
      else drawPixelAmmo(pc, '#5c3a21', '#eab308', rc);
    } else if (base.includes('crossbow')) drawPixelCrossbow(pc, '#7d4f2f', rc, '#ffe066', base.includes('repeater'));
    else if (base.includes('bow')) drawPixelBow(pc, '#9e6b3d', rc, '#ffe066', base === 'heavybow');
    else if (base.includes('dagger') || base.includes('kris') || base.includes('kukri') || base.includes('stiletto') || base.includes('scimitar') || base.includes('cutlass'))
      drawPixelDagger(pc, rc, '#f2c14e', '#ffffff', base === 'kris', base === 'scimitar' || base === 'cutlass' || base === 'kukri');
    else if (base.includes('sword')) drawPixelSword(pc, rc, '#ffffff', '#f2c14e', '#5e3a22', base === 'greatsword', rar >= 3);
    else if (base === 'hammer') drawPixelHammer(pc, rc, '#f2c14e', '#ffffff');
    else if (base === 'wand' || base === 'staff' || base.startsWith('sceptre_')) drawPixelStaff(pc, '#7d4f2f', rc, '#f2c14e', base === 'wand');
    else if (base === 'shield') drawPixelShield(pc, rc, '#f2c14e', '#ffffff');
    else if (base === 'buckler' || base.startsWith('buckler_')) {
      const u = String(item?.u || '');
      if (u === 'mirror_targe') drawPixelBuckler(pc, '#9be0ff', '#38bdf8', '#ffffff', 'mirror');
      else if (u === 'wardens_riposte') drawPixelBuckler(pc, '#f2c14e', '#7f1d1d', '#ffe066', 'wardens');
      else if (u === 'quicksilver_parrier') drawPixelBuckler(pc, '#e2e8f0', '#38bdf8', '#7fe0ff', 'quicksilver');
      else if (u === 'sunglass_rondache') drawPixelBuckler(pc, '#f59e0b', '#fb7185', '#fef08a', 'sunglass');
      else if (base === 'buckler_spiked') drawPixelBuckler(pc, '#cbd5e1', rc, '#ff9a47', 'spiked');
      else if (base === 'buckler_runed') drawPixelBuckler(pc, '#67e8f9', rc, '#a855f7', 'runed');
      else if (base === 'buckler_gilded') drawPixelBuckler(pc, '#f2c14e', rc, '#ffe066', 'gilded');
      else drawPixelBuckler(pc, '#94a3b8', rc, '#e2e8f0', 'iron');
    }
    else if (base === 'focus') drawPixelBook(pc, rc, '#f2c14e', '#ffffff');
    else if (base.startsWith('ball_')) drawPixelOrb(pc, '#1b2740', rc);
    else if (base === 'quiver') drawPixelQuiver(pc, '#7d4f2f', rc, '#ffe066');
    else if (base === 'flask') paintDetailedFlask(pc, fKind || 'life');
    else if (base === 'belt_spellblade') drawPixelBelt(pc, '#2e2256', '#818cf8', '#38bdf8');
    else if (base.includes('belt')) drawPixelBelt(pc, '#5c3d28', rc);
    else if (base.includes('helm') || base.includes('hood') || base.includes('circlet')) drawPixelHelm(pc, rc, '#f2c14e', '#ffffff', base.includes('hood') ? 'hood' : base.includes('circlet') ? 'circlet' : 'great');
    else if (base.includes('boots') || base.includes('slippers') || base.includes('striders')) drawPixelBoots(pc, rc, '#f2c14e');
    else if (base.includes('gloves') || base.includes('wraps') || base.includes('silk')) drawPixelGloves(pc, rc, '#f2c14e');
    else if (base === 'greaves_ev') drawPixelGreaves(pc, '#244233', '#54d17a', 'stalker', rc);
    else if (base === 'greaves_es') drawPixelGreaves(pc, '#2c2463', '#7fe0ff', 'astral', rc);
    else if (base === 'greaves_hybrid') drawPixelGreaves(pc, '#5c4d3e', '#54d17a', 'brigandine', rc);
    else if (base === 'greaves_ar_es') drawPixelGreaves(pc, '#6b7aa3', '#f2c14e', 'templar', rc);
    else if (base === 'greaves_ev_es') drawPixelGreaves(pc, '#231f40', '#c98aff', 'mirage', rc);
    else if (base.includes('greaves')) drawPixelGreaves(pc, rc, '#f2c14e', 'plate');
    else if (base === 'amulet') drawPixelAmulet(pc, '#f2c14e', rc);
    else if (base === 'ring') drawPixelRing(pc, '#f2c14e', rc);
    else drawPixelArmor(pc, rc, '#f2c14e', '#ffffff', 'plate');

    pc.applyPixelBevel(0.18);
    pc.autoOutline('#090b14');
  });

  const bob = Math.sin(t * 4.2 + x * 0.1) * 1.6;
  blitSprite(g, spr, x, y - 1 + bob, 0.52, false, 0.5, 1.0);
}
