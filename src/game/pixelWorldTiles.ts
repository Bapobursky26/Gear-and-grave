/* eslint-disable @typescript-eslint/no-explicit-any */
/* ============================================================================
   TERRARIA-GRADE PIXEL-ART WORLD TILES, BIOME PARALLAX & INTERACTIVE PROPS
   Replaces flat solid rectangles in rooms & Dry Harbor with cached 32x32
   pixel-textured stone masonry tiles, beveled capstones, weathered planks,
   gnarled biome trees/spires/bookshelves/gears, ornate treasure chests,
   ancient shrines, trial obelisks, and biome gateways!
   ============================================================================ */
import { PixelCanvas, makeRamp, getCachedSprite, blitSprite } from './pixelSpriteEngine';

export interface BiomePalette {
  skyTop: string;
  skyBot: string;
  farLayer: string;
  midLayer: string;
  floorTop: string;
  floorFill: string;
  platTop: string;
  platSide: string;
  accent: string;
  particle: string;
}

/**
 * Generates a cached 32x32 (16x16 world unit) seamless Terraria pixel masonry tile
 * with weathered stone courses, Bayer dither mottling, dark mortar crevices, and
 * biome-specific speckles (salt crust, crystal veins, wax drips, rust rivets, moss).
 */
export function getBiomeMasonryTile(biome: string, pal: BiomePalette): HTMLCanvasElement {
  const key = `tile_masonry_${biome}_${pal.floorFill}_${pal.accent}`;
  return getCachedSprite(key, 32, 32, (pc) => {
    const base = makeRamp(pal.floorFill);
    const mid = makeRamp(pal.midLayer);
    const acc = makeRamp(pal.accent);

    // Fill with dark mortar base
    pc.rect(0, 0, 32, 32, '#0a0d16');

    // 4 staggered beveled pixel stone bricks inside 32x32 tile
    const bricks: [number, number, number, number][] = [
      [1, 1, 14, 14],
      [17, 1, 14, 14],
      [9, 17, 14, 14],
      [25, 17, 7, 14],
      [0, 17, 7, 14]
    ];
    bricks.forEach(([bx, by, bw, bh], idx) => {
      const ramp = idx % 3 === 0 ? mid : base;
      pc.shadedRect(bx, by, bw, bh, ramp, false);
      // Crisp top-left stone bevel highlight & bottom-right shadow
      pc.hline(bx, by, bw, ramp.light);
      pc.vline(bx, by, bh, ramp.light);
      pc.hline(bx, by + bh - 1, bw, ramp.deep);
      pc.vline(bx + bw - 1, by, bh, ramp.deep);
      // Subtle weathered pixel speckles & cracks
      const sx = bx + ((idx * 5 + 3) % Math.max(2, bw - 2));
      const sy = by + ((idx * 7 + 4) % Math.max(2, bh - 2));
      pc.px(sx, sy, ramp.deep);
      pc.px(sx + 1, sy + 1, ramp.deep);
      if (idx === 1 || idx === 2) {
        pc.px(bx + 3, by + 3, acc.dark);
        if (biome === 'rust') {
          // Iron rivets in corners!
          pc.px(bx + 2, by + 2, acc.light);
          pc.px(bx + bw - 3, by + 2, acc.light);
        } else if (biome === 'glass' || biome === 'salt') {
          pc.px(bx + 4, by + 5, acc.glint);
        }
      }
    });
  });
}

/**
 * Generates a cached 32x16 (16x8 world unit) Terraria capstone / floor-top tile
 * with dark ink outline, beveled stone slabs, and overhanging biome flora/frost/rust!
 */
export function getBiomeCapTile(biome: string, pal: BiomePalette): HTMLCanvasElement {
  const key = `tile_cap_${biome}_${pal.floorTop}_${pal.accent}`;
  return getCachedSprite(key, 32, 16, (pc) => {
    const cap = makeRamp(pal.floorTop);
    const acc = makeRamp(pal.accent);
    // Crisp 1px top ink line
    pc.hline(0, 0, 32, '#090b14');
    // Two beveled flagstone slabs
    for (const bx of [0, 16]) {
      pc.shadedRect(bx + 1, 1, 14, 9, cap);
      pc.hline(bx + 1, 1, 14, cap.glint);
      pc.hline(bx + 1, 2, 14, cap.light);
      pc.vline(bx, 1, 9, '#090b14');
      pc.hline(bx, 10, 16, '#090b14');
    }
    // Biome overhanging organic pixel details (salt icicles, crystal teeth, wax drips, rust bolts, hub timber nails)
    if (biome === 'hub') {
      pc.px(4, 5, '#e8c296');
      pc.px(12, 5, '#2b1e15');
      pc.px(20, 5, '#e8c296');
      pc.px(28, 5, '#2b1e15');
    } else {
      pc.shadedPoly([[4, 10], [8, 10], [6, 14]], acc);
      pc.shadedPoly([[20, 10], [25, 10], [22, 15]], acc);
      pc.px(6, 11, acc.glint);
      pc.px(22, 11, acc.glint);
    }
  });
}

/**
 * Stamps Terraria pixel-art tiled masonry cleanly into any rectangular ground/wall block!
 */
export function drawPixelTiledBlock(
  g: CanvasRenderingContext2D,
  biome: string,
  pal: BiomePalette,
  x: number,
  y: number,
  w: number,
  h: number,
  withCap = true
) {
  const bx = Math.round(x);
  const by = Math.round(y);
  const bw = Math.round(w);
  const bh = Math.round(h);
  if (bw <= 0 || bh <= 0) return;

  const tile = getBiomeMasonryTile(biome, pal);
  const cap = getBiomeCapTile(biome, pal);
  const prevSmooth = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = false;

  g.save();
  // Crisp outer ink silhouette around solid architectural block
  g.fillStyle = '#090b14';
  g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  g.beginPath();
  g.rect(bx, by, bw, bh);
  g.clip();

  // Stamp 16x16 world-unit (32x32 pixel) masonry tiles seamlessly!
  const step = 16;
  const startY = withCap ? by + 5 : by;
  for (let ty = startY; ty < by + bh; ty += step) {
    for (let tx = bx; tx < bx + bw; tx += step) {
      g.drawImage(tile, tx, ty, step, step);
    }
  }
  // Subtle depth shadow gradient toward bottom of block
  const sh = g.createLinearGradient(0, by, 0, by + bh);
  sh.addColorStop(0, 'rgba(0,0,0,0)');
  sh.addColorStop(0.75, 'rgba(6,8,16,0.22)');
  sh.addColorStop(1, 'rgba(4,6,12,0.58)');
  g.fillStyle = sh;
  g.fillRect(bx, by, bw, bh);

  if (withCap) {
    for (let tx = bx; tx < bx + bw; tx += 16) {
      g.drawImage(cap, tx, by - 1, 16, 8);
    }
  }
  g.restore();
  g.imageSmoothingEnabled = prevSmooth;
}

/**
 * Draws rich pixel-art biome background parallax silhouettes firmly anchored into
 * a continuous layered pixel horizon ground bank (NEVER floating!) plus distant
 * biome ridges, trees, crystal spires, library shelves, candle towers, cogwheels,
 * vaulted arches, and Dry Harbor twilight rooftops.
 */
export function drawPixelBiomeParallax(
  g: CanvasRenderingContext2D,
  biome: string,
  pal: BiomePalette,
  cam: number,
  camY: number,
  W: number,
  H: number,
  WW: number,
  t: number,
  curFloor?: number
) {
  // Grounded horizon line locked cleanly to the visible floor elevation so trees/pillars NEVER float!
  const floorScreenY = typeof curFloor === 'number' ? curFloor - camY : H - 36;
  const farGroundY = Math.round(Math.max(H * 0.52, Math.min(H + 12, floorScreenY - 12)));
  const midGroundY = Math.round(Math.max(H * 0.6, Math.min(H + 22, floorScreenY + 2)));

  // Continuous Far Biome Ridge Bank (extends down to bottom of viewport — eliminates any floating gap!)
  g.save();
  const farBankCol = pal.farLayer;
  const midBankCol = pal.midLayer;
  g.fillStyle = farBankCol;
  g.beginPath();
  g.moveTo(0, H + 40);
  for (let x = 0; x <= W + 24; x += 24) {
    const wx = x + cam * 0.2;
    const hill = Math.round(Math.sin(wx * 0.015) * 9 + Math.cos(wx * 0.037) * 5);
    g.lineTo(x, farGroundY - 14 + hill);
  }
  g.lineTo(W + 24, H + 40);
  g.closePath();
  g.fill();
  g.restore();

  if (biome === 'salt') {
    // Grounded Petrified Orchard Trees with deep roots + low salt-bramble bushes!
    const treeFar = getCachedSprite(`bg_salt_tree_far_v2_${pal.farLayer}`, 68, 148, (pc) => {
      const r = makeRamp(pal.farLayer);
      pc.shadedPoly([[29, 44], [39, 44], [46, 147], [22, 147]], r);
      pc.shadedPoly([[24, 132], [14, 147], [28, 147]], r);
      pc.shadedPoly([[44, 132], [54, 147], [40, 147]], r);
      pc.shadedEllipse(34, 34, 24, 16, r, false);
      pc.shadedEllipse(18, 44, 14, 11, r, false);
      pc.shadedEllipse(50, 42, 14, 11, r, false);
      pc.shadedEllipse(34, 20, 18, 12, r, false);
      for (const sx of [12, 24, 44, 56]) {
        pc.shadedPoly([[sx, 50], [sx + 3, 50], [sx + 1, 62 + (sx % 7)]], makeRamp('#dbe7f3'));
      }
      pc.autoOutline('#090b14');
    });
    const treeMid = getCachedSprite(`bg_salt_tree_mid_v2_${pal.midLayer}`, 80, 158, (pc) => {
      const r = makeRamp(pal.midLayer);
      const salt = makeRamp('#dbe7f3');
      pc.shadedPoly([[34, 48], [46, 48], [55, 157], [25, 157]], r);
      // Flared gnarly tree roots gripping the earth
      pc.shadedPoly([[28, 134], [14, 157], [32, 157]], r);
      pc.shadedPoly([[52, 134], [66, 157], [48, 157]], r);
      pc.shadedEllipse(40, 36, 30, 18, r, false);
      pc.shadedEllipse(20, 48, 16, 12, r, false);
      pc.shadedEllipse(60, 46, 16, 12, r, false);
      pc.shadedEllipse(40, 20, 21, 13, r, false);
      // Frost-salt dusting along top of branches
      pc.shadedEllipse(40, 15, 15, 5, salt, false);
      pc.shadedEllipse(20, 41, 10, 4, salt, false);
      for (const sx of [14, 28, 52, 66]) {
        pc.shadedPoly([[sx, 54], [sx + 4, 54], [sx + 2, 70 + (sx % 9)]], salt);
      }
      pc.autoOutline('#090b14');
    });
    const bushMid = getCachedSprite(`bg_salt_bush_v2_${pal.midLayer}`, 56, 34, (pc) => {
      const r = makeRamp(pal.midLayer);
      const salt = makeRamp('#e2edf7');
      pc.shadedEllipse(28, 22, 22, 11, r, false);
      pc.shadedEllipse(14, 25, 12, 8, r, false);
      pc.shadedEllipse(42, 25, 12, 8, r, false);
      pc.shadedEllipse(28, 15, 13, 6, salt, false);
      pc.autoOutline('#090b14');
    });
    for (let i = 0; i < WW / 68 + 3; i++) {
      const tx = i * 68 - cam * 0.24;
      if (tx < -64 || tx > W + 64) continue;
      // Vary height via scale rather than lifting the trunk off the ground!
      const sc = 0.64 + ((i * 17) % 5) * 0.04;
      blitSprite(g, treeFar, tx, farGroundY + 18, sc, i % 2 === 1, 0.5, 1.0);
    }
    for (let i = 0; i < WW / 102 + 3; i++) {
      const tx = i * 102 - cam * 0.48;
      if (tx < -76 || tx > W + 76) continue;
      const sc = 0.68 + ((i * 13) % 5) * 0.04;
      blitSprite(g, treeMid, tx, midGroundY + 20, sc, i % 2 === 0, 0.5, 1.0);
      blitSprite(g, bushMid, tx + 42, midGroundY + 10, 0.72, i % 2 === 1, 0.5, 1.0);
    }
  } else if (biome === 'glass') {
    // Grounded Faceted Prismatic Crystal Cathedral Spires & Crystal Shrubs!
    const spireSpr = getCachedSprite(`bg_glass_spire_v2_${pal.midLayer}`, 52, 168, (pc) => {
      const r = makeRamp(pal.midLayer);
      const gl = makeRamp('#7fe0ff');
      pc.shadedPoly([[26, 4], [36, 46], [46, 167], [6, 167], [16, 46]], r);
      pc.shadedPoly([[26, 4], [26, 167], [16, 46]], gl);
      pc.shadedPoly([[12, 72], [4, 108], [16, 138]], gl);
      pc.shadedPoly([[40, 62], [49, 102], [37, 134]], r);
      pc.sparkle(26, 10, '#ffffff', '#7fe0ff');
      pc.autoOutline('#090b14');
    });
    for (let i = 0; i < WW / 72 + 3; i++) {
      const sx = i * 72 - cam * 0.26;
      if (sx < -54 || sx > W + 54) continue;
      const sc = 0.62 + ((i * 19) % 5) * 0.05;
      blitSprite(g, spireSpr, sx, farGroundY + 20, sc, false, 0.5, 1.0);
    }
    for (let i = 0; i < WW / 108 + 3; i++) {
      const sx = i * 108 - cam * 0.52;
      if (sx < -64 || sx > W + 64) continue;
      const sc = 0.72 + ((i * 23) % 4) * 0.06;
      blitSprite(g, spireSpr, sx, midGroundY + 22, sc, i % 2 === 1, 0.5, 1.0);
    }
  } else if (biome === 'ink') {
    // Grounded Gothic Drowned Library Bookshelf Towers
    const shelfSpr = getCachedSprite(`bg_ink_shelf_v2_${pal.farLayer}`, 64, 158, (pc) => {
      const wood = makeRamp(pal.farLayer);
      const shelf = makeRamp(pal.midLayer);
      pc.shadedRect(4, 12, 56, 146, wood);
      pc.shadedPoly([[2, 12], [32, 2], [62, 12]], shelf);
      const bookCols = ['#495a87', '#6b3b5c', '#2e5963', '#7a633b', '#523b80'];
      for (let row = 0; row < 6; row++) {
        const sy = 24 + row * 21;
        pc.rect(8, sy, 48, 16, '#0d1120');
        pc.hline(6, sy + 16, 52, shelf.light);
        let bx = 10;
        let bi = row;
        while (bx < 50) {
          const bw = 4 + (bi % 3);
          const bh = 10 + (bi % 5);
          pc.shadedRect(bx, sy + 16 - bh, bw, bh, makeRamp(bookCols[bi % bookCols.length]));
          bx += bw + 1;
          bi++;
        }
      }
      pc.autoOutline('#090b14');
    });
    for (let i = 0; i < WW / 74 + 3; i++) {
      const bx = i * 74 - cam * 0.32;
      if (bx < -70 || bx > W + 70) continue;
      const sc = 0.72 + ((i * 11) % 4) * 0.04;
      blitSprite(g, shelfSpr, bx, midGroundY + 22, sc, false, 0.5, 1.0);
    }
  } else if (biome === 'wax') {
    // Grounded Dripping Melted Tallow Candle-Spires
    const fl = Math.floor(t * 7) % 2;
    const candleSpr = getCachedSprite(`bg_wax_candle_v2_${pal.midLayer}_${fl}`, 52, 156, (pc) => {
      const wax = makeRamp(pal.midLayer);
      const drip = makeRamp('#cfa678');
      pc.shadedPoly([[8, 155], [12, 32], [40, 32], [44, 155]], wax);
      pc.shadedPoly([[12, 32], [17, 32], [17, 66], [13, 60]], drip);
      pc.shadedPoly([[24, 32], [30, 32], [28, 82], [23, 74]], drip);
      pc.shadedPoly([[34, 32], [40, 32], [39, 58], [35, 52]], drip);
      pc.vline(26, 24, 9, '#2b1b14');
      pc.shadedPoly([[26, 6 - fl * 2], [32, 18], [26, 26], [20, 18]], makeRamp('#ff7a3d'));
      pc.shadedPoly([[26, 12 - fl], [29, 19], [26, 24], [23, 19]], makeRamp('#ffe866'));
      pc.px(26, 19, '#ffffff');
      pc.autoOutline('#090b14');
    });
    for (let i = 0; i < WW / 78 + 3; i++) {
      const cx = i * 78 - cam * 0.32;
      if (cx < -54 || cx > W + 54) continue;
      const sc = 0.62 + ((i * 17) % 5) * 0.06;
      blitSprite(g, candleSpr, cx, midGroundY + 22, sc, i % 2 === 1, 0.5, 1.0);
    }
  } else if (biome === 'rust') {
    // Grounded Riveted Iron Cistern Columns & Rotating Corroded Pixel Cogwheels!
    const pipeSpr = getCachedSprite(`bg_rust_pipe_v2_${pal.farLayer}`, 32, 150, (pc) => {
      const iron = makeRamp(pal.farLayer);
      const rust = makeRamp('#a85634');
      pc.shadedRect(6, 4, 20, 146, iron);
      for (let py = 18; py < 140; py += 28) {
        pc.shadedRect(3, py, 26, 7, rust);
        pc.px(7, py + 3, '#ffe0b2');
        pc.px(24, py + 3, '#ffe0b2');
      }
      pc.autoOutline('#090b14');
    });
    const cogSpr = getCachedSprite(`bg_rust_cog_${pal.midLayer}`, 64, 64, (pc) => {
      const iron = makeRamp(pal.midLayer);
      const rust = makeRamp('#a85634');
      const c = 32;
      for (let a = 0; a < 10; a++) {
        const ang = (a * Math.PI * 2) / 10;
        pc.line(c + Math.cos(ang) * 18, c + Math.sin(ang) * 18, c + Math.cos(ang) * 28, c + Math.sin(ang) * 28, rust.mid, 5);
      }
      pc.shadedEllipse(c, c, 21, 21, iron);
      for (let y = c - 10; y <= c + 10; y++) {
        for (let x = c - 10; x <= c + 10; x++) {
          if ((x - c) * (x - c) + (y - c) * (y - c) < 88) pc.clearPx(x, y);
        }
      }
      pc.line(c - 18, c, c + 18, c, iron.dark, 3);
      pc.line(c, c - 18, c, c + 18, iron.dark, 3);
      pc.circle(c, c, 5, rust.light);
      pc.autoOutline('#090b14');
    });
    for (let i = 0; i < WW / 98 + 3; i++) {
      const cx = i * 98 - cam * 0.32;
      if (cx < -60 || cx > W + 60) continue;
      blitSprite(g, pipeSpr, cx, midGroundY + 22, 0.85, false, 0.5, 1.0);
      blitSprite(g, cogSpr, cx, Math.min(midGroundY - 24, 118 + ((i * 37) % 48) - camY * 0.2), 0.85, false, 0.5, 0.5, t * (i % 2 === 0 ? 0.3 : -0.25));
    }
  } else if (biome === 'hush' || biome === 'clear') {
    // Grounded Vaulted Gothic Arches / Cascading Cistern Spillway Colonnades
    const archSpr = getCachedSprite(`bg_arch_v2_${biome}_${pal.midLayer}`, 64, 158, (pc) => {
      const st = makeRamp(pal.midLayer);
      const hi = makeRamp(pal.accent);
      pc.shadedRect(4, 14, 14, 144, st);
      pc.shadedRect(46, 14, 14, 144, st);
      pc.shadedPoly([[2, 14], [32, 2], [62, 14], [62, 26], [46, 26], [32, 14], [18, 26], [2, 26]], st);
      if (biome === 'clear') {
        pc.ditherRect(20, 22, 24, 136, '#4a7fa3', '#9be0ff', 0.35);
        pc.vline(26, 22, 136, '#e6f8ff');
        pc.vline(38, 22, 136, '#e6f8ff');
      } else {
        pc.hline(16, 24, 32, hi.light);
      }
      pc.autoOutline('#090b14');
    });
    for (let i = 0; i < WW / 84 + 3; i++) {
      const ax = i * 84 - cam * 0.34;
      if (ax < -70 || ax > W + 70) continue;
      blitSprite(g, archSpr, ax, midGroundY + 22, 0.84, false, 0.5, 1.0);
    }
  } else {
    // Dry Harbor Twilight Harbor Gabled Roofs & Grounded Dockside Houses!
    const houseSpr = getCachedSprite(`bg_hub_house_v2_${pal.farLayer}`, 64, 118, (pc) => {
      const wall = makeRamp(pal.farLayer);
      const roof = makeRamp(pal.midLayer);
      pc.shadedRect(8, 34, 48, 84, wall);
      pc.shadedPoly([[2, 36], [32, 8], [62, 36]], roof);
      pc.shadedRect(16, 48, 10, 14, makeRamp('#f2c14e'));
      pc.vline(21, 48, 14, '#2a2230');
      pc.hline(16, 55, 10, '#2a2230');
      pc.shadedRect(38, 48, 10, 14, makeRamp('#ff9a47'));
      pc.vline(43, 48, 14, '#2a2230');
      pc.autoOutline('#090b14');
    });
    for (let i = 0; i < WW / 76 + 3; i++) {
      const bx = i * 76 - cam * 0.3;
      if (bx < -70 || bx > W + 70) continue;
      const sc = 0.72 + ((i * 19) % 4) * 0.06;
      blitSprite(g, houseSpr, bx, midGroundY + 14, sc, i % 2 === 1, 0.5, 1.0);
    }
  }

  // Continuous Midground Shrubbery / Ridge Lip right behind curFloor so everything sits seamlessly on terrain!
  g.save();
  g.fillStyle = midBankCol;
  g.beginPath();
  g.moveTo(0, H + 40);
  for (let x = 0; x <= W + 16; x += 16) {
    const wx = x + cam * 0.48;
    const mound = Math.round(Math.sin(wx * 0.045) * 4 + Math.cos(wx * 0.09) * 2);
    g.lineTo(x, midGroundY - 3 + mound);
  }
  g.lineTo(W + 16, H + 40);
  g.closePath();
  g.fill();
  g.restore();
}

/**
 * Draws crisp, grounded Terraria-style pixel-art biome shrubbery, ferns, brambles,
 * crystal flora, ink-mushrooms, wax-mounds, rust valves, hush-reeds & harbor foliage
 * directly seated on curFloor (world-space) so rooms feel alive and rooted!
 */
export function drawBiomeFloorShrubbery(
  g: CanvasRenderingContext2D,
  biome: string,
  pal: BiomePalette,
  WW: number,
  curFloor: number,
  roomSeed: number,
  t: number
) {
  const fl = Math.floor(t * 6) % 2;

  const getShrub = (variant: number): HTMLCanvasElement => {
    const key = `floor_shrub_${biome}_${variant}_${biome === 'wax' ? fl : 0}`;
    return getCachedSprite(key, 44, 34, (pc) => {
      if (biome === 'salt') {
        // Frosted salt-bramble bushes, gnarly white orchard shrubs & salt crystals
        const leaf = makeRamp(variant === 0 ? '#5b7c87' : '#4a6b62');
        const frost = makeRamp('#e2eef8');
        const bark = makeRamp('#5e4c42');
        if (variant === 0) {
          // Layered salt-frosted orchard shrub
          pc.shadedEllipse(22, 24, 15, 9, leaf);
          pc.shadedEllipse(12, 26, 9, 7, leaf);
          pc.shadedEllipse(32, 26, 9, 7, leaf);
          pc.shadedEllipse(22, 18, 10, 6, frost);
          pc.px(15, 22, '#ffffff');
          pc.px(29, 21, '#c8e4ff');
        } else if (variant === 1) {
          // Gnarled salt-fern & white blossom tuft
          pc.line(22, 32, 10, 16, bark.mid, 2);
          pc.line(22, 32, 22, 12, bark.mid, 2);
          pc.line(22, 32, 34, 16, bark.mid, 2);
          pc.shadedEllipse(10, 15, 6, 4, leaf);
          pc.shadedEllipse(22, 11, 7, 5, frost);
          pc.shadedEllipse(34, 15, 6, 4, leaf);
          pc.sparkle(22, 10, '#ffffff');
        } else {
          // Calcified crystal cluster with mossy shrub base
          pc.shadedEllipse(22, 28, 14, 5, leaf);
          pc.shadedPoly([[12, 30], [16, 11], [21, 30]], frost);
          pc.shadedPoly([[21, 30], [27, 7], [32, 30]], makeRamp('#b8d4ee'));
          pc.sparkle(27, 10, '#ffffff');
        }
      } else if (biome === 'glass') {
        const crys = makeRamp('#7fe0ff');
        const fern = makeRamp('#2f788f');
        if (variant === 0) {
          // Prismatic crystal fern bush
          pc.shadedEllipse(22, 26, 14, 7, fern);
          pc.shadedPoly([[10, 29], [6, 13], [16, 26]], crys);
          pc.shadedPoly([[22, 29], [22, 7], [28, 26]], crys);
          pc.shadedPoly([[32, 29], [38, 13], [27, 26]], makeRamp('#c084fc'));
          pc.sparkle(22, 10, '#ffffff');
        } else {
          // Shattered glass lotus cluster
          pc.shadedPoly([[12, 31], [17, 14], [23, 31]], crys);
          pc.shadedPoly([[20, 31], [26, 10], [31, 31]], makeRamp('#e0f7ff'));
          pc.shadedPoly([[28, 31], [35, 18], [37, 31]], makeRamp('#58b8db'));
          pc.sparkle(26, 13, '#ffffff');
        }
      } else if (biome === 'ink') {
        const reed = makeRamp('#2f3f6b');
        const cap = makeRamp('#7a97e8');
        if (variant === 0) {
          // Bioluminescent ink-cap mushrooms & dark archive ferns
          pc.shadedEllipse(22, 27, 14, 6, reed);
          pc.shadedRect(13, 18, 4, 13, makeRamp('#5c6b94'));
          pc.shadedEllipse(15, 16, 8, 5, cap);
          pc.shadedRect(27, 21, 4, 10, makeRamp('#5c6b94'));
          pc.shadedEllipse(29, 19, 6, 4, makeRamp('#b589ff'));
          pc.px(13, 15, '#ffffff');
          pc.px(29, 18, '#ffffff');
        } else {
          // Sunken leather-bound grimoire stack with creeping ink vines
          pc.shadedRect(8, 25, 22, 7, makeRamp('#4f3861'));
          pc.shadedRect(12, 19, 18, 6, makeRamp('#344e78'));
          pc.shadedRect(15, 14, 13, 5, makeRamp('#7d6138'));
          pc.hline(13, 22, 16, '#9cb4ff');
          pc.line(30, 31, 36, 18, reed.light, 2);
          pc.px(36, 17, '#9cb4ff');
        }
      } else if (biome === 'wax') {
        const wax = makeRamp('#d9b07e');
        const shrub = makeRamp('#8f5e34');
        if (variant === 0) {
          // Clustered ritual tallow candles with flickering pixel flames
          pc.shadedEllipse(22, 29, 15, 4, wax);
          pc.shadedRect(10, 18, 7, 13, wax);
          pc.shadedRect(19, 12, 8, 19, makeRamp('#ebd0a7'));
          pc.shadedRect(29, 20, 6, 11, wax);
          pc.shadedPoly([[13, 17], [15, 11 - fl], [11, 15]], makeRamp('#ff7a3d'));
          pc.shadedPoly([[23, 11], [25, 4 - fl], [21, 9]], makeRamp('#ffe066'));
          pc.px(23, 7 - fl, '#ffffff');
        } else {
          // Honeycomb wax-mound & amber fungal shrub
          pc.shadedEllipse(22, 25, 15, 8, shrub);
          pc.shadedEllipse(15, 21, 8, 6, wax);
          pc.shadedEllipse(29, 22, 7, 5, wax);
          pc.px(15, 19, '#ffe899');
          pc.px(28, 20, '#ffe899');
        }
      } else if (biome === 'rust') {
        const iron = makeRamp('#693b29');
        const moss = makeRamp('#5c7344');
        const brass = makeRamp('#d48b46');
        if (variant === 0) {
          // Mossy scrap-shrub & half-buried cogwheel
          pc.shadedEllipse(22, 26, 15, 7, moss);
          pc.shadedEllipse(16, 23, 9, 8, iron);
          pc.circle(16, 23, 3, '#1a1110');
          pc.shadedRect(24, 15, 6, 16, brass);
          pc.shadedRect(21, 13, 12, 4, brass);
        } else {
          // Riveted iron floor valve & rust ferns
          pc.shadedRect(10, 26, 24, 6, iron);
          pc.shadedRect(18, 16, 8, 12, iron);
          pc.shadedEllipse(22, 14, 8, 3, brass);
          pc.line(10, 30, 6, 18, moss.light, 2);
          pc.line(34, 30, 38, 19, moss.light, 2);
        }
      } else if (biome === 'hush') {
        const pale = makeRamp('#8f99b3');
        const reed = makeRamp('#576078');
        if (variant === 0) {
          // Pale weeping hush-reeds & ghost-blossom bush
          pc.shadedEllipse(22, 27, 14, 6, reed);
          for (const rx of [10, 16, 22, 28, 34]) {
            pc.line(rx, 31, rx + (rx < 22 ? -3 : 3), 12 + (rx % 5), pale.mid, 2);
            pc.px(rx + (rx < 22 ? -3 : 3), 11 + (rx % 5), '#ffffff');
          }
        } else {
          // Weathered silent stone lantern & pale moss
          pc.shadedEllipse(22, 29, 13, 4, reed);
          pc.shadedRect(18, 16, 8, 15, pale);
          pc.shadedRect(14, 9, 16, 8, reed);
          pc.rect(18, 11, 8, 4, '#e6eeff');
          pc.shadedPoly([[12, 10], [22, 4], [32, 10]], pale);
        }
      } else if (biome === 'clear') {
        const lush = makeRamp('#3b8c73');
        const aqua = makeRamp('#8be4ff');
        if (variant === 0) {
          // Emerald cattails & lush mossy water-fern shrub
          pc.shadedEllipse(22, 27, 15, 6, lush);
          for (const rx of [11, 18, 26, 33]) {
            pc.line(rx, 31, rx + (rx % 2 === 0 ? 2 : -2), 10 + (rx % 6), lush.light, 2);
          }
          pc.shadedRect(17, 11, 3, 6, makeRamp('#7d5232'));
          pc.shadedRect(25, 13, 3, 5, makeRamp('#7d5232'));
          pc.hline(8, 31, 28, aqua.light);
        } else {
          // Shimmering spillway water-lilies & flowering moss rock
          pc.shadedEllipse(22, 26, 13, 7, makeRamp('#4e6e7a'));
          pc.shadedEllipse(18, 22, 9, 5, lush);
          pc.sparkle(16, 19, '#ffe066', '#ffffff');
          pc.sparkle(26, 21, '#ff9ec7', '#ffffff');
        }
      } else {
        // Dry Harbor dockside bushes, lantern posts & rope coils
        const bush = makeRamp('#3f7054');
        const wood = makeRamp('#855b38');
        if (variant === 0) {
          pc.shadedEllipse(22, 25, 14, 8, bush);
          pc.shadedEllipse(14, 27, 8, 6, bush);
          pc.shadedEllipse(30, 27, 8, 6, bush);
          pc.px(17, 21, '#ffe066');
          pc.px(27, 23, '#ff9a47');
        } else {
          pc.shadedRect(10, 18, 14, 14, wood);
          pc.shadedRect(24, 23, 10, 9, makeRamp('#b58450'));
          pc.hline(10, 24, 14, '#3d2817');
          pc.vline(17, 18, 14, '#3d2817');
        }
      }
      pc.applyPixelBevel(0.15);
      pc.autoOutline('#090b14');
    });
  };

  for (let gx = 32; gx < WW - 32; gx += 54) {
    const hsh = (gx * 37 + roomSeed * 73) % 97;
    if (hsh < 24) continue;
    const variant = hsh % (biome === 'salt' ? 3 : 2);
    const spr = getShrub(variant);
    const sc = 0.56 + (hsh % 3) * 0.08;
    blitSprite(g, spr, gx + (hsh % 13) - 6, curFloor + 1, sc, hsh % 2 === 1, 0.5, 1.0);
  }
}

/* ============================================================================
   CRISP PIXEL-ART WORLD PROPS: CHESTS, SHRINES, OBELISKS & GATEWAYS
   ============================================================================ */
export function drawPixelChest(g: CanvasRenderingContext2D, x: number, y: number, opened: boolean) {
  const spr = getCachedSprite(`prop_chest_${opened ? 1 : 0}`, 44, 34, (pc) => {
    const wood = makeRamp('#966134');
    const gold = makeRamp('#f2c14e');
    if (opened) {
      // Opened chest with dark interior & raised vaulted lid
      pc.shadedRect(5, 6, 34, 10, wood);
      pc.shadedRect(5, 15, 34, 16, wood);
      pc.rect(8, 14, 28, 8, '#120d0a');
      pc.shadedRect(5, 15, 4, 16, gold);
      pc.shadedRect(35, 15, 4, 16, gold);
      pc.hline(6, 15, 32, gold.light);
    } else {
      // Ornate Terraria Gold-Banded Treasure Chest!
      pc.shadedPoly([[6, 8], [38, 8], [40, 16], [4, 16]], wood);
      pc.shadedRect(5, 16, 34, 15, wood);
      pc.shadedRect(5, 8, 4, 23, gold);
      pc.shadedRect(35, 8, 4, 23, gold);
      pc.shadedRect(5, 15, 34, 3, gold);
      // Jeweled clasp
      pc.shadedRect(18, 13, 8, 9, gold);
      pc.rect(20, 15, 4, 4, '#7fe0ff');
      pc.px(21, 16, '#ffffff');
    }
    pc.applyPixelBevel(0.18);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, spr, x, y, 0.5, false, 0.5, 1.0);
}

export function drawPixelShrine(g: CanvasRenderingContext2D, x: number, y: number, col: string, opened: boolean, t: number) {
  const bob = Math.round(Math.sin(t * 4) * 2);
  const spr = getCachedSprite(`prop_shrine_${col}_${opened ? 1 : 0}`, 40, 62, (pc) => {
    const stone = makeRamp('#495473');
    const gem = makeRamp(col);
    // Stepped stone altar base
    pc.shadedRect(4, 53, 32, 7, stone);
    pc.shadedRect(8, 22, 24, 32, stone);
    pc.shadedRect(6, 19, 28, 5, stone);
    if (!opened) {
      // Glowing recessed rune chamber + levitating diamond crystal
      pc.rect(12, 27, 16, 20, '#0f1320');
      pc.shadedPoly([[20, 29], [25, 37], [20, 45], [15, 37]], gem);
      pc.sparkle(20, 35, '#ffffff');
    } else {
      pc.rect(12, 27, 16, 20, '#181e30');
    }
    pc.applyPixelBevel(0.18);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, spr, x, y, 0.5, false, 0.5, 1.0);
  if (!opened) {
    const gemSpr = getCachedSprite(`prop_shrine_gem_${col}`, 16, 22, (pc) => {
      pc.shadedPoly([[8, 2], [14, 11], [8, 20], [2, 11]], makeRamp(col));
      pc.sparkle(8, 9, '#ffffff');
      pc.autoOutline('#090b14');
    });
    blitSprite(g, gemSpr, x, y - 28 + bob, 0.5, false, 0.5, 0.5);
  }
}

export function drawPixelTrialObelisk(g: CanvasRenderingContext2D, x: number, y: number, discovered: boolean, t: number) {
  const pulse = Math.round(Math.sin(t * 5) * 2);
  const spr = getCachedSprite(`prop_obelisk_${discovered ? 1 : 0}`, 44, 72, (pc) => {
    const obs = makeRamp('#34284a');
    const fire = makeRamp(discovered ? '#ff9a47' : '#7f62a6');
    pc.shadedRect(4, 62, 36, 8, obs);
    pc.shadedPoly([[10, 62], [13, 18], [22, 6], [31, 18], [34, 62]], obs);
    // Glowing vertical runic rift
    pc.shadedPoly([[22, 16], [26, 36], [22, 54], [18, 36]], fire);
    pc.vline(22, 20, 30, discovered ? '#fff6b0' : '#d9a8ff');
    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, spr, x, y, 0.5, false, 0.5, 1.0);
  const orbSpr = getCachedSprite(`prop_obelisk_orb_${discovered ? 1 : 0}`, 18, 18, (pc) => {
    pc.shadedEllipse(9, 9, 6, 6, makeRamp(discovered ? '#ffe066' : '#c084fc'));
    pc.sparkle(8, 8, '#ffffff');
    pc.autoOutline('#090b14');
  });
  blitSprite(g, orbSpr, x, y - 38 + pulse, 0.5, false, 0.5, 0.5);
}

export function drawPixelGateway(
  g: CanvasRenderingContext2D,
  gKind: string,
  x: number,
  y: number,
  open: boolean,
  eCol: string,
  t: number
) {
  const frame = Math.floor(t * 5) % 2;
  const spr = getCachedSprite(`prop_gate_${gKind}_${open ? 1 : 0}_${eCol}_${frame}`, 76, 98, (pc) => {
    const cx = 38;
    const portal = makeRamp(eCol);

    if (gKind === 'archive_ladder' || gKind === 'rust_ladder') {
      const rail = makeRamp(gKind === 'rust_ladder' ? '#b86239' : '#7f93c4');
      const hatch = makeRamp(gKind === 'rust_ladder' ? '#4a261c' : '#263052');
      pc.shadedRect(cx - 22, 6, 44, 18, hatch);
      pc.shadedRect(cx - 16, 10, 32, 10, open ? portal : makeRamp('#111420'));
      pc.shadedRect(cx - 14, 22, 6, 74, rail);
      pc.shadedRect(cx + 8, 22, 6, 74, rail);
      for (let ry = 28; ry <= 88; ry += 12) {
        pc.shadedRect(cx - 10, ry, 20, 4, open ? makeRamp('#e8eef7') : rail);
      }
    } else {
      const frameHex =
        gKind === 'salt_arch'
          ? '#cfdbe8'
          : gKind === 'prism_mirror'
            ? '#7fe0ff'
            : gKind === 'tallow_arch'
              ? '#d9b589'
              : gKind === 'hush_door'
                ? '#4c546b'
                : '#476f91';
      const fr = makeRamp(frameHex);
      // Vaulted gothic stone/crystal portal archway
      pc.shadedPoly([[cx - 28, 96], [cx - 28, 26], [cx - 18, 10], [cx, 4], [cx + 18, 10], [cx + 28, 26], [cx + 28, 96]], fr);
      // Inner portal doorway
      pc.shadedPoly(
        [[cx - 17, 96], [cx - 17, 30], [cx - 10, 18], [cx, 14], [cx + 10, 18], [cx + 17, 30], [cx + 17, 96]],
        open ? portal : makeRamp('#111524')
      );
      if (open) {
        // Swirling luminous portal core
        pc.shadedPoly([[cx - 9, 92], [cx - 9, 34], [cx, 22], [cx + 9, 34], [cx + 9, 92]], makeRamp('#f4fbff'));
        pc.sparkle(cx - 4 + frame * 8, 44 + frame * 10, '#ffffff', portal.light);
        pc.sparkle(cx + 5 - frame * 8, 68 - frame * 8, '#ffffff', portal.light);
      }
      // Keystone jewel / twin tallow flames
      if (gKind === 'tallow_arch') {
        pc.shadedPoly([[cx - 22, 24], [cx - 20, 12 - frame * 2], [cx - 17, 24]], makeRamp('#ff7a3d'));
        pc.shadedPoly([[cx + 17, 24], [cx + 20, 12 - frame * 2], [cx + 22, 24]], makeRamp('#ff7a3d'));
      } else {
        pc.shadedPoly([[cx, 2], [cx + 6, 10], [cx, 18], [cx - 6, 10]], open ? portal : fr);
      }
    }
    pc.applyPixelBevel(0.18);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, spr, x, y, 0.52, false, 0.5, 1.0);
}

/**
 * Crisp pixel-art Dry Harbor interactive fixtures (Vault Chest, Obsidian Spite Altar, Ornate Mirror)
 */
export function drawHubSpiteAltar(g: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const pulse = Math.floor(t * 4) % 2;
  const spr = getCachedSprite(`hub_spite_altar_${pulse}`, 64, 70, (pc) => {
    const obs = makeRamp('#3a244a');
    const vio = makeRamp('#c084fc');
    pc.shadedRect(6, 58, 52, 10, obs);
    pc.shadedPoly([[12, 58], [16, 14], [32, 4], [48, 14], [52, 58]], obs);
    pc.shadedPoly([[32, 14], [42, 34], [32, 50], [22, 34]], vio);
    pc.shadedEllipse(32, 34, 5 + pulse, 7 + pulse, makeRamp('#f3e8ff'));
    pc.sparkle(32, 32, '#ffffff');
    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, spr, x, y, 0.5, false, 0.5, 1.0);
}

export function drawHubVanityMirror(g: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const glint = Math.floor(t * 5) % 4;
  const spr = getCachedSprite(`hub_vanity_mirror_${glint}`, 52, 92, (pc) => {
    const frame = makeRamp('#d4a74a');
    const glass = makeRamp('#5894cf');
    pc.shadedRect(6, 82, 40, 8, makeRamp('#5c678a'));
    pc.shadedPoly([[10, 82], [10, 18], [26, 6], [42, 18], [42, 82]], frame);
    pc.shadedPoly([[16, 76], [16, 22], [26, 14], [36, 22], [36, 76]], glass);
    // Animated diagonal mirror sheen
    const gy = 22 + glint * 12;
    pc.line(17, gy + 8, 35, gy, '#e0f7ff', 3);
    pc.sparkle(26, 8, '#7fe0ff', '#ffffff');
    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, spr, x, y, 0.5, false, 0.5, 1.0);
}
