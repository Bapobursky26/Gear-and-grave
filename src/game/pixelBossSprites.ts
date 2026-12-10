/* eslint-disable @typescript-eslint/no-explicit-any */
/* ============================================================================
   CALAMITY-GRADE UNIQUE MULTI-LAYER PINNACLE BOSS PIXEL SPRITES (ALL 5 BOSSES!)
   Each Pinnacle Boss has a radically unique silhouette, size, and non-humanoid
   or monstrous Calamity-style anatomy:
     1. Vaelor   — Colossal Molten Furnace-Dragon / Boiler Wyrm (Wide & Massive)
     2. Nyxara   — Giant Stained-Glass Cosmic Moth-Seraph (Huge Sweeping Wings)
     3. Malakor  — Gigantic Eldritch Brain-Skull Kraken + Detached Claw Hands
     4. Vexarion — Towering Haunted Cathedral Bell-Titan + Swinging Soul Clapper
     5. Aurelius — Grand Celestial Clockwork Sun-Orrery Archon + Spinning Rings
   ============================================================================ */
import { makeRamp, getCachedSprite, blitSprite } from './pixelSpriteEngine';

function normalizePinnacleId(raw: any): 'vaelor' | 'nyxara' | 'malakor' | 'vexarion' | 'aurelius' {
  const s = String(raw || '')
    .toLowerCase()
    .replace(/^pinnacle_/, '');
  if (s.includes('vaelor')) return 'vaelor';
  if (s.includes('nyxara')) return 'nyxara';
  if (s.includes('malakor')) return 'malakor';
  if (s.includes('vexarion')) return 'vexarion';
  return 'aurelius';
}

/* ============================================================================
   1. VAELOR — COLOSSAL MOLTEN FURNACE-DRAGON / BOILER WYRM (Non-Humanoid!)
   Huge armored volcanic furnace-dragon with roaring boiler ribcage, twin
   smokestacks, sinuous segmented iron tail, blazing dragon wings & dripping wax!
   ============================================================================ */
function drawVaelor(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number, phase: number) {
  const enraged = phase >= 2;
  const hover = Math.sin(t * 2.6) * 3;
  const wingBeat = Math.sin(t * (enraged ? 7.2 : 4.4));
  const frame = Math.floor(t * 7) % 3;
  const jawOpen = (e.wind || 0) > 0 ? 1 : frame === 1 ? 1 : 0;

  // Ambient furnace-dragon heat aura
  g.save();
  const aura = g.createRadialGradient(cx, cy - 34 + hover, 6, cx, cy - 34 + hover, enraged ? 74 : 56);
  aura.addColorStop(0, enraged ? 'rgba(255, 200, 70, 0.44)' : 'rgba(255, 110, 40, 0.3)');
  aura.addColorStop(0.55, 'rgba(210, 48, 20, 0.14)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = aura;
  g.beginPath();
  g.arc(cx, cy - 34 + hover, enraged ? 74 : 56, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Layer 1: Sinuous Segmented Armored Wyrm Tail coiling behind!
  const segSpr = getCachedSprite(`pb2_vaelor_seg_${enraged ? 1 : 0}`, 28, 28, (pc) => {
    const rust = makeRamp('#6e3626');
    const magma = makeRamp(enraged ? '#ffe066' : '#ff6b2b');
    const brass = makeRamp('#d49042');
    pc.shadedEllipse(14, 14, 11, 10, rust);
    pc.shadedEllipse(14, 14, 6, 5, magma);
    pc.shadedPoly([[10, 4], [14, 0], [18, 4]], brass);
    pc.autoOutline('#090b14');
  });
  for (let i = 5; i >= 1; i--) {
    const sx = cx - f * (14 + i * 9);
    const sy = cy - 16 - i * 3 + Math.sin(t * 4.2 - i * 0.85) * 7 + hover;
    const sc = 0.56 - i * 0.06;
    blitSprite(g, segSpr, sx, sy, sc, f < 0, 0.5, 0.5);
  }

  // Layer 2: Colossal Ragged Molten-Flame Dragon Wings
  const wingSpr = getCachedSprite(`pb2_vaelor_wing_${enraged ? 1 : 0}_${frame}`, 96, 80, (pc) => {
    const iron = makeRamp('#4d261d');
    const magma = makeRamp('#ff6b2b');
    const gold = makeRamp('#ffe066');
    const wag = frame * 3;
    // Heavy riveted wing bone struts
    pc.shadedPoly([[8, 56], [42, 16 - wag], [90, 8 - wag], [76, 36 - wag], [44, 46]], iron);
    // Blazing molten membrane webs
    pc.shadedPoly([[16, 54], [46, 22 - wag], [84, 16 - wag], [70, 46 - wag], [48, 40], [38, 64], [18, 60]], magma);
    pc.shadedPoly([[24, 52], [50, 28 - wag], [76, 24 - wag], [58, 46 - wag]], gold);
    pc.sparkle(76, 18 - wag, '#ffffff', '#ffe066');
    pc.autoOutline('#090b14');
  });
  const wAng = wingBeat * 0.28;
  blitSprite(g, wingSpr, cx - f * 8, cy - 36 + hover, 0.58, f < 0, 0.1, 0.68, -wAng * f);
  blitSprite(g, wingSpr, cx + f * 6, cy - 38 + hover, 0.52, f > 0, 0.1, 0.68, wAng * f - 0.14 * f);

  // Layer 3: Armored Blast-Furnace Dragon Torso, Twin Smokestacks, Dripping Wax & Huge Dragon Head!
  const bodySpr = getCachedSprite(`pb2_vaelor_body_${enraged ? 1 : 0}_${jawOpen}`, 136, 128, (pc) => {
    const iron = makeRamp('#5e2d22');
    const steel = makeRamp('#4a4d61');
    const wax = makeRamp('#e3be8a');
    const magma = makeRamp(enraged ? '#ffe866' : '#ff702b');
    const brass = makeRamp('#e5a542');
    const cx0 = 62;

    // Twin riveted furnace smokestacks on back belching glowing embers!
    pc.shadedRect(cx0 - 24, 16, 12, 30, steel);
    pc.shadedRect(cx0 - 27, 14, 18, 6, brass);
    pc.shadedRect(cx0 - 8, 12, 12, 32, steel);
    pc.shadedRect(cx0 - 11, 10, 18, 6, brass);
    pc.circle(cx0 - 18, 8, 5, magma.light);
    pc.circle(cx0 - 2, 5, 6, magma.glint);

    // Massive hunched draconic boiler body & ribbed furnace belly
    pc.shadedEllipse(cx0 - 4, 72, 34, 28, iron);
    // Glowing blast-furnace core grate inside chest
    pc.shadedEllipse(cx0 + 2, 74, 20, 16, makeRamp('#1b0d12'));
    pc.shadedEllipse(cx0 + 2, 75, 16, 12, magma);
    pc.shadedEllipse(cx0 + 2, 76, 8, 6, makeRamp('#fff9cc'));
    for (let rx = cx0 - 10; rx <= cx0 + 14; rx += 6) {
      pc.vline(rx, 60, 29, steel.dark);
      pc.vline(rx + 1, 60, 29, steel.light);
    }

    // Melted Tallow Wax dripping off armor plates
    pc.shadedPoly([[cx0 - 28, 56], [cx0 - 20, 56], [cx0 - 22, 84], [cx0 - 27, 78]], wax);
    pc.shadedPoly([[cx0 + 16, 52], [cx0 + 24, 52], [cx0 + 22, 76], [cx0 + 17, 70]], wax);

    // Heavy clawed dragon forelimbs
    pc.shadedPoly([[cx0 - 24, 88], [cx0 - 34, 114], [cx0 - 16, 118], [cx0 - 10, 94]], iron);
    pc.shadedPoly([[cx0 + 10, 88], [cx0 + 22, 114], [cx0 + 36, 112], [cx0 + 24, 90]], iron);
    for (const clawX of [cx0 - 34, cx0 - 26, cx0 + 24, cx0 + 33]) {
      pc.shadedPoly([[clawX, 112], [clawX + 4, 122], [clawX + 7, 112]], brass);
    }

    // Thick armored neck + Colossal Horned Dragon-Boiler Head!
    pc.shadedPoly([[cx0 + 8, 52], [cx0 + 30, 32], [cx0 + 44, 48], [cx0 + 26, 68]], iron);
    // Sweeping swept-back obsidian/brass dragon horns
    pc.shadedPoly([[cx0 + 22, 30], [cx0 + 2, 10], [cx0 + 14, 34]], brass);
    pc.shadedPoly([[cx0 + 32, 28], [cx0 + 18, 4], [cx0 + 28, 32]], brass);
    // Upper armored draconic snout
    pc.shadedPoly([[cx0 + 22, 26], [cx0 + 66, 30], [cx0 + 70, 42], [cx0 + 30, 44]], steel);
    // Glowing blazing dragon eye
    pc.shadedPoly([[cx0 + 38, 32], [cx0 + 50, 34], [cx0 + 44, 39]], magma);
    pc.px(cx0 + 44, 35, '#ffffff');
    // Hinged molten lower jaw (opens wide when roaring / winding up!)
    const jDrop = jawOpen ? 9 : 2;
    pc.shadedPoly([[cx0 + 30, 44 + jDrop], [cx0 + 64, 46 + jDrop], [cx0 + 58, 56 + jDrop], [cx0 + 28, 52 + jDrop]], iron);
    // Roaring fiery throat + iron fangs
    if (jawOpen) {
      pc.shadedPoly([[cx0 + 34, 43], [cx0 + 60, 44], [cx0 + 56, 48 + jDrop], [cx0 + 34, 48 + jDrop]], magma);
    }
    for (const fx of [cx0 + 40, cx0 + 49, cx0 + 58]) {
      pc.rect(fx, 42, 3, 5, '#fff6d6');
      pc.rect(fx + 2, 43 + jDrop, 3, 4, '#fff6d6');
    }

    pc.applyPixelBevel(0.22);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, bodySpr, cx, cy + hover, 0.62, f < 0, 0.48, 0.96);
}

/* ============================================================================
   2. NYXARA — GIANT STAINED-GLASS COSMIC MOTH-SERAPH (Non-Humanoid!)
   Breathtaking colossal prismatic moth-seraph with 4 huge stained-glass
   cathedral wings etched with Wright ink runes, glowing crystal thorax & mirrors!
   ============================================================================ */
function drawNyxara(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number, phase: number) {
  const enraged = phase >= 2;
  const hover = Math.sin(t * 3.1) * 5;
  const flap = Math.sin(t * (enraged ? 8.5 : 5.4));
  const frame = Math.floor(t * 8) % 2;

  // Starlit ice-prism cosmic halo
  g.save();
  const aura = g.createRadialGradient(cx, cy - 38 + hover, 5, cx, cy - 38 + hover, 68);
  aura.addColorStop(0, 'rgba(130, 235, 255, 0.36)');
  aura.addColorStop(0.55, 'rgba(145, 92, 245, 0.16)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = aura;
  g.beginPath();
  g.arc(cx, cy - 38 + hover, 68, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Layer 1: Colossal Upper & Lower Stained-Glass Cathedral Moth Wings (4 Huge Wings!)
  const upperWing = getCachedSprite(`pb2_nyxara_uwing_${enraged ? 1 : 0}_${frame}`, 104, 86, (pc) => {
    const cyan = makeRamp('#7fe0ff');
    const vio = makeRamp(enraged ? '#e056fd' : '#7a5cff');
    const ink = makeRamp('#1b2242');
    const gold = makeRamp('#ffe066');
    // Dramatic pointed cosmic moth forewing
    pc.shadedPoly([[6, 52], [38, 12], [96, 6], [90, 42], [58, 66], [10, 62]], ink);
    pc.shadedPoly([[14, 50], [42, 18], [88, 14], [82, 40], [54, 58], [16, 56]], cyan);
    // Stained-glass leading & violet prism eye-spot!
    pc.shadedEllipse(62, 34, 15, 13, vio);
    pc.shadedEllipse(62, 34, 8, 7, makeRamp('#eefbff'));
    pc.circle(62, 34, 3, '#090b14');
    pc.line(12, 52, 88, 16, gold.light, 2);
    pc.line(38, 22, 54, 58, ink.deep, 2);
    pc.sparkle(84, 16, '#ffffff', '#7fe0ff');
    pc.sparkle(42, 26, '#ffffff');
    pc.autoOutline('#090b14');
  });
  const lowerWing = getCachedSprite(`pb2_nyxara_lwing_${enraged ? 1 : 0}`, 80, 68, (pc) => {
    const cyan = makeRamp('#58b8db');
    const vio = makeRamp('#8b5cf6');
    const ink = makeRamp('#1b2242');
    pc.shadedPoly([[6, 12], [58, 16], [74, 48], [46, 64], [28, 48], [6, 34]], ink);
    pc.shadedPoly([[12, 18], [52, 22], [64, 46], [44, 56], [26, 42]], vio);
    pc.shadedEllipse(44, 38, 9, 8, cyan);
    pc.sparkle(44, 38, '#ffffff');
    pc.autoOutline('#090b14');
  });

  const wScaleX = 0.56 * (0.86 + flap * 0.14);
  blitSprite(g, lowerWing, cx - 8, cy - 30 + hover, 0.54, true, 0.08, 0.25, -flap * 0.22);
  blitSprite(g, lowerWing, cx + 8, cy - 30 + hover, 0.54, false, 0.08, 0.25, flap * 0.22);
  blitSprite(g, upperWing, cx - 6, cy - 42 + hover, wScaleX, true, 0.06, 0.65, flap * 0.24);
  blitSprite(g, upperWing, cx + 6, cy - 42 + hover, wScaleX, false, 0.06, 0.65, -flap * 0.24);

  // Layer 2: Slender Faceted Crystal Thorax, Flowing Ink-Script Ribbons & Multi-Eyed Moth Crown!
  const bodySpr = getCachedSprite(`pb2_nyxara_body_${enraged ? 1 : 0}_${frame}`, 68, 120, (pc) => {
    const cx0 = 34;
    const ice = makeRamp('#b8f2ff');
    const ink = makeRamp('#222a4d');
    const vio = makeRamp('#c084fc');
    const gold = makeRamp('#f2c14e');

    // Flowing Wright Ink-Script Ribbons trailing down
    const sw = frame === 0 ? -4 : 4;
    pc.shadedPoly([[cx0 - 8, 72], [cx0 - 18 + sw, 114], [cx0 - 10 + sw, 116], [cx0 - 2, 74]], ink);
    pc.shadedPoly([[cx0 + 8, 72], [cx0 + 18 - sw, 114], [cx0 + 10 - sw, 116], [cx0 + 2, 74]], ink);
    pc.line(cx0 - 13 + sw, 88, cx0 - 14 + sw, 108, '#7fe0ff', 1);
    pc.line(cx0 + 13 - sw, 88, cx0 + 14 - sw, 108, '#c084fc', 1);

    // Segmented crystalline moth abdomen & lantern-core thorax
    pc.shadedPoly([[cx0 - 10, 56], [cx0 + 10, 56], [cx0 + 6, 98], [cx0, 108], [cx0 - 6, 98]], ice);
    for (let sy = 64; sy <= 92; sy += 8) {
      pc.hline(cx0 - 8, sy, 16, ink.dark);
    }
    pc.shadedEllipse(cx0, 44, 13, 16, ink);
    pc.shadedPoly([[cx0, 32], [cx0 + 8, 44], [cx0, 56], [cx0 - 8, 44]], vio);
    pc.sparkle(cx0, 44, '#ffffff');

    // Feathered Crystal Moth Antennae & Multi-Eyed Crown Head!
    pc.line(cx0 - 6, 20, cx0 - 22, 4, gold.light, 2);
    pc.line(cx0 + 6, 20, cx0 + 22, 4, gold.light, 2);
    pc.line(cx0 - 14, 12, cx0 - 24, 12, ice.light, 1);
    pc.line(cx0 + 14, 12, cx0 + 24, 12, ice.light, 1);
    pc.shadedEllipse(cx0, 24, 11, 10, ice);
    // 6 Luminous Cosmic Eyes across her mirrored visage
    pc.rect(cx0 - 6, 22, 4, 3, '#090b14');
    pc.rect(cx0 + 2, 22, 4, 3, '#090b14');
    pc.px(cx0 - 5, 23, '#7fe0ff');
    pc.px(cx0 + 4, 23, '#7fe0ff');
    pc.px(cx0 - 3, 18, '#e056fd');
    pc.px(cx0 + 3, 18, '#e056fd');
    pc.px(cx0, 26, '#ffe066');

    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, bodySpr, cx, cy + hover, 0.56, f < 0, 0.5, 0.96);

  // Layer 3: 4 Orbiting Shattered Mirror-Prisms
  const prismSpr = getCachedSprite('pb2_nyxara_prism', 22, 32, (pc) => {
    pc.shadedPoly([[11, 2], [20, 16], [11, 30], [2, 16]], makeRamp('#7fe0ff'));
    pc.shadedPoly([[11, 8], [15, 16], [11, 24], [7, 16]], makeRamp('#ffffff'));
    pc.autoOutline('#090b14');
  });
  for (let i = 0; i < 4; i++) {
    const ang = t * (enraged ? 2.8 : 1.7) + (i * Math.PI) / 2;
    const ox = cx + Math.cos(ang) * 44;
    const oy = cy - 40 + hover + Math.sin(ang) * 18;
    blitSprite(g, prismSpr, ox, oy, 0.46, false, 0.5, 0.5, ang);
  }
}

/* ============================================================================
   3. MALAKOR — GIGANTIC ELDRITCH BRAIN-SKULL KRAKEN + DETACHED CLAW HANDS!
   Pure Calamity Lovecraftian horror: massive split floating ivory skull with
   throbbing exposed Chaos brain, giant staring singularity eye, 8 animated
   writhing abyssal tentacles & 2 detached hovering skeletal claw hands!
   ============================================================================ */
function drawMalakor(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number, phase: number) {
  const enraged = phase >= 2;
  const hover = Math.sin(t * 2.1) * 4;
  const frame = Math.floor(t * 7) % 3;

  // Swirling violet-magenta entropy void vortex behind Malakor
  g.save();
  const aura = g.createRadialGradient(cx, cy - 42 + hover, 8, cx, cy - 42 + hover, 76);
  aura.addColorStop(0, 'rgba(232, 86, 253, 0.36)');
  aura.addColorStop(0.55, 'rgba(88, 28, 135, 0.24)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = aura;
  g.beginPath();
  g.arc(cx, cy - 42 + hover, 76, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Layer 1: 8 Animated Writhing Abyssal Kraken Tentacles trailing underneath!
  const tentSpr = getCachedSprite(`pb2_malakor_tent_${frame}`, 28, 66, (pc) => {
    const purp = makeRamp('#4c1d95');
    const mag = makeRamp('#e056fd');
    const bend = frame === 0 ? -7 : frame === 1 ? 0 : 7;
    pc.line(14, 4, 14 + bend, 34, purp.mid, 8);
    pc.line(14 + bend, 34, 14 - bend, 62, purp.dark, 5);
    // Glowing chaos suction cups along tentacle
    pc.circle(13 + bend * 0.5, 20, 2, mag.light);
    pc.circle(14 + bend, 36, 2, mag.glint);
    pc.circle(14 - bend * 0.5, 50, 2, mag.light);
    pc.autoOutline('#090b14');
  });
  for (let i = 0; i < 6; i++) {
    const spread = (i - 2.5) * 12;
    const sw = Math.sin(t * 3.8 + i * 1.1) * 0.25;
    blitSprite(g, tentSpr, cx + spread, cy - 28 + hover, 0.56, i >= 3, 0.5, 0.08, sw);
  }

  // Layer 2: Colossal Cracked Bone-Skull + Exposed Throbbing Chaos Brain + Singularity Maw Eye!
  const skullSpr = getCachedSprite(`pb2_malakor_skull_${enraged ? 1 : 0}_${frame}`, 112, 114, (pc) => {
    const cx0 = 56;
    const bone = makeRamp('#d9d2e9');
    const brain = makeRamp('#c026d3');
    const voidR = makeRamp('#190a2b');
    const glow = makeRamp(enraged ? '#ff4d94' : '#e056fd');

    // Crown of floating cracked obsidian horns
    pc.shadedPoly([[cx0 - 30, 34], [cx0 - 48, 6], [cx0 - 18, 26]], voidR);
    pc.shadedPoly([[cx0 + 30, 34], [cx0 + 48, 6], [cx0 + 18, 26]], voidR);
    pc.shadedPoly([[cx0 - 14, 24], [cx0 - 22, 4], [cx0 - 6, 20]], glow);
    pc.shadedPoly([[cx0 + 14, 24], [cx0 + 22, 4], [cx0 + 6, 20]], glow);

    // Exposed pulsing convoluted Chaos Brain crowning the split cranium!
    pc.shadedEllipse(cx0, 28, 30, 20, brain);
    pc.shadedEllipse(cx0 - 16, 26, 12, 11, brain);
    pc.shadedEllipse(cx0 + 16, 26, 12, 11, brain);
    pc.line(cx0 - 20, 20, cx0 - 6, 25, '#4a044e', 2);
    pc.line(cx0 + 6, 20, cx0 + 20, 25, '#4a044e', 2);
    pc.line(cx0 - 12, 30, cx0 + 12, 30, '#4a044e', 2);

    // Massive Cracked Ivory Bone-Skull Faceplate
    pc.shadedPoly(
      [
        [cx0 - 34, 34],
        [cx0 - 38, 64],
        [cx0 - 22, 86],
        [cx0 - 16, 102],
        [cx0 + 16, 102],
        [cx0 + 22, 86],
        [cx0 + 38, 64],
        [cx0 + 34, 34]
      ],
      bone
    );
    // Deep abyssal eye sockets with searing violet pupils
    pc.shadedEllipse(cx0 - 16, 56, 11, 9, voidR);
    pc.shadedEllipse(cx0 + 16, 56, 11, 9, voidR);
    pc.circle(cx0 - 16, 56, 4 + (frame === 1 ? 1 : 0), glow.glint);
    pc.circle(cx0 + 16, 56, 4 + (frame === 1 ? 1 : 0), glow.glint);
    pc.px(cx0 - 16, 56, '#ffffff');
    pc.px(cx0 + 16, 56, '#ffffff');

    // Gaping split jaw housing a colossal staring Chaos Singularity Eye!
    pc.shadedEllipse(cx0, 84, 18, 16, voidR);
    pc.shadedEllipse(cx0, 84, 12, 11, glow);
    pc.shadedEllipse(cx0, 84, 5, 9, makeRamp('#090b14'));
    pc.sparkle(cx0 - 3, 80, '#ffffff');
    // Jagged upper & lower skull fangs framing the singularity
    for (let tx = cx0 - 12; tx <= cx0 + 12; tx += 6) {
      pc.rect(tx, 68, 3, 6, bone.glint);
      pc.rect(tx, 95, 3, 6, bone.mid);
    }

    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, skullSpr, cx, cy - 10 + hover, 0.58, false, 0.5, 0.92);

  // Layer 3: TWO HUGE DETACHED FLOATING SKELETAL CLAW HANDS bobbing menacingly on left & right!
  const handSpr = getCachedSprite(`pb2_malakor_hand_${enraged ? 1 : 0}`, 48, 56, (pc) => {
    const bone = makeRamp('#d9d2e9');
    const glow = makeRamp(enraged ? '#ff4d94' : '#e056fd');
    pc.shadedEllipse(24, 28, 12, 14, bone);
    // Glowing palm eye!
    pc.circle(24, 28, 5, glow.mid);
    pc.circle(24, 28, 2, '#090b14');
    // 4 sharp clawed skeletal fingers reaching downward/forward
    pc.shadedPoly([[10, 26], [4, 48], [11, 44], [16, 30]], bone);
    pc.shadedPoly([[18, 36], [16, 54], [22, 50], [23, 38]], bone);
    pc.shadedPoly([[26, 36], [28, 54], [33, 50], [31, 38]], bone);
    pc.shadedPoly([[34, 26], [42, 46], [36, 44], [31, 30]], bone);
    pc.autoOutline('#090b14');
  });
  const handBobL = Math.sin(t * 3.4) * 6;
  const handBobR = Math.cos(t * 3.4) * 6;
  const swipe = (e.wind || 0) > 0 ? Math.sin(t * 18) * 8 : 0;
  blitSprite(g, handSpr, cx - 44 + swipe * 0.4, cy - 34 + handBobL + hover, 0.58, false, 0.5, 0.5, -0.25 + Math.sin(t * 2.5) * 0.12);
  blitSprite(g, handSpr, cx + 44 - swipe * 0.4, cy - 34 + handBobR + hover, 0.58, true, 0.5, 0.5, 0.25 - Math.sin(t * 2.5) * 0.12);
}

/* ============================================================================
   4. VEXARION — TOWERING HAUNTED CATHEDRAL BELL-TITAN (Non-Humanoid!)
   Giant sentient cursed bronze cathedral bell bound in spectral chains,
   housing a screaming ghostly soul-skull clapper inside, crowned with a
   gothic belfry spire, swinging chained censer-lanterns & 5 wisp-skulls!
   ============================================================================ */
function drawVexarion(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number, phase: number) {
  const enraged = phase >= 2;
  const hover = Math.sin(t * 2.3) * 4;
  const tollTilt = (e.wind || 0) > 0 ? Math.sin(t * 22) * 0.18 : Math.sin(t * 2.1) * 0.06;
  const frame = Math.floor(t * 6) % 2;

  // Spectral cyan-violet belfry mist aura
  g.save();
  const aura = g.createRadialGradient(cx, cy - 42 + hover, 6, cx, cy - 42 + hover, 68);
  aura.addColorStop(0, 'rgba(130, 240, 255, 0.34)');
  aura.addColorStop(0.6, 'rgba(139, 92, 246, 0.18)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = aura;
  g.beginPath();
  g.arc(cx, cy - 42 + hover, 68, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Layer 1: Swinging Chained Soul-Censer Lantern Arms on Left & Right
  const censerSpr = getCachedSprite(`pb2_vex_censer_${frame}`, 30, 48, (pc) => {
    const bronze = makeRamp('#5e4d42');
    const soul = makeRamp('#6ee7f7');
    // Hanging chain links
    for (let cy0 = 2; cy0 < 18; cy0 += 5) {
      pc.shadedRect(13, cy0, 4, 4, bronze);
    }
    // Ornate glowing soul-lantern cage
    pc.shadedPoly([[15, 16], [26, 26], [23, 40], [15, 46], [7, 40], [4, 26]], bronze);
    pc.shadedEllipse(15, 31, 6, 8, soul);
    pc.sparkle(15, 29 + frame, '#ffffff');
    pc.autoOutline('#090b14');
  });
  const cSwing = Math.sin(t * 3.6) * 0.3;
  blitSprite(g, censerSpr, cx - 34, cy - 46 + hover, 0.56, false, 0.5, 0.08, cSwing);
  blitSprite(g, censerSpr, cx + 34, cy - 46 + hover, 0.56, true, 0.5, 0.08, -cSwing);

  // Layer 2: Colossal Cracked Cursed Cathedral Bell Body + Gothic Spire Crown + Screaming Skull Clapper!
  const bellSpr = getCachedSprite(`pb2_vex_bell_${enraged ? 1 : 0}_${frame}`, 116, 148, (pc) => {
    const cx0 = 58;
    const bronze = makeRamp('#4f475c');
    const gold = makeRamp('#d4a74a');
    const soul = makeRamp(enraged ? '#ff79c6' : '#7fe0ff');
    const bone = makeRamp('#e2ecf7');

    // Towering Gothic Belfry Spire Crown atop the bell
    pc.shadedPoly([[cx0, 2], [cx0 + 10, 26], [cx0 - 10, 26]], gold);
    pc.shadedPoly([[cx0 - 16, 12], [cx0 - 10, 32], [cx0 - 22, 32]], bronze);
    pc.shadedPoly([[cx0 + 16, 12], [cx0 + 22, 32], [cx0 + 10, 32]], bronze);
    pc.shadedRect(cx0 - 26, 28, 52, 8, gold);

    // Massive Flared Gothic Cathedral Bell Shell!
    pc.shadedPoly(
      [
        [cx0 - 24, 34],
        [cx0 + 24, 34],
        [cx0 + 34, 78],
        [cx0 + 48, 108],
        [cx0 - 48, 108],
        [cx0 - 34, 78]
      ],
      bronze
    );
    // Glowing rune inscription bands across the bell bronze
    pc.shadedRect(cx0 - 28, 54, 56, 6, gold);
    pc.shadedRect(cx0 - 40, 96, 80, 7, gold);
    for (let rx = cx0 - 20; rx <= cx0 + 20; rx += 10) {
      pc.rect(rx, 56, 4, 2, soul.glint);
    }
    // Jagged glowing spirit-crack split down the center of the bell!
    pc.line(cx0 - 2, 40, cx0 + 6, 64, soul.glint, 3);
    pc.line(cx0 + 6, 64, cx0 - 4, 88, soul.glint, 3);
    pc.line(cx0 - 4, 88, cx0 + 2, 102, '#ffffff', 2);

    // Hollow dark interior bell mouth + Roaring Ghostly Soul-Skull Clapper!
    pc.shadedEllipse(cx0, 110, 40, 11, makeRamp('#0e0b1a'));
    const clX = cx0 + (frame === 0 ? -4 : 4);
    pc.shadedEllipse(clX, 116, 18, 16, soul);
    pc.shadedEllipse(clX, 118, 12, 12, bone);
    pc.rect(clX - 7, 114, 5, 5, '#090b14');
    pc.rect(clX + 2, 114, 5, 5, '#090b14');
    pc.px(clX - 5, 116, soul.glint);
    pc.px(clX + 4, 116, soul.glint);
    pc.rect(clX - 5, 123, 10, 5, '#090b14');
    pc.rect(clX - 3, 124, 2, 3, bone.light);
    pc.rect(clX + 1, 124, 2, 3, bone.light);
    // Spectral mist tendrils pouring from the open bell
    for (let i = -2; i <= 2; i++) {
      pc.line(cx0 + i * 14, 116, cx0 + i * 16 + (frame ? 3 : -3), 140, soul.mid, 3);
    }

    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, bellSpr, cx, cy + hover, 0.58, false, 0.5, 0.96, tollTilt);

  // Layer 3: 5 Orbiting Screaming Wisp-Skulls circling the Haunted Belfry
  const wispSpr = getCachedSprite('pb2_vex_wisp', 20, 22, (pc) => {
    pc.shadedEllipse(10, 10, 7, 7, makeRamp('#e2ecf7'));
    pc.rect(6, 9, 3, 3, '#090b14');
    pc.rect(11, 9, 3, 3, '#090b14');
    pc.px(7, 10, '#7fe0ff');
    pc.px(12, 10, '#7fe0ff');
    pc.autoOutline('#090b14');
  });
  for (let i = 0; i < 5; i++) {
    const ang = t * 2.2 + (i * Math.PI * 2) / 5;
    blitSprite(g, wispSpr, cx + Math.cos(ang) * 44, cy - 42 + hover + Math.sin(ang) * 18, 0.48, false, 0.5, 0.5);
  }
}

/* ============================================================================
   5. AURELIUS — GRAND CELESTIAL CLOCKWORK SUN-ORRERY ARCHON
   The Wrights' final failsafe: a luminous porcelain-masked mechanical seraph
   embedded inside a colossal 3-ring counter-rotating golden astronomical
   orrery with orbiting suns, 6 radiant sun-blade wings & twin Chrono-Sabers!
   ============================================================================ */
function drawAurelius(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number, phase: number) {
  const enraged = phase >= 2;
  const hover = Math.sin(t * 2.8) * 3.5;

  // Radiant golden-electric chrono aura
  g.save();
  const aura = g.createRadialGradient(cx, cy - 42 + hover, 8, cx, cy - 42 + hover, 74);
  aura.addColorStop(0, 'rgba(255, 232, 110, 0.42)');
  aura.addColorStop(0.55, 'rgba(127, 224, 255, 0.18)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = aura;
  g.beginPath();
  g.arc(cx, cy - 42 + hover, 74, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Layer 1: Giant Outer Spinning Brass Orrery Gear Ring
  const outerRing = getCachedSprite(`pb2_aur_outer_${enraged ? 1 : 0}`, 140, 140, (pc) => {
    const gold = makeRamp('#f2c14e');
    const cyan = makeRamp('#7fe0ff');
    const c = 70;
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI * 2) / 16;
      pc.line(c + Math.cos(ang) * 52, c + Math.sin(ang) * 52, c + Math.cos(ang) * 65, c + Math.sin(ang) * 65, gold.mid, 5);
    }
    pc.shadedEllipse(c, c, 55, 55, gold);
    for (let y = c - 44; y <= c + 44; y++) {
      for (let x = c - 44; x <= c + 44; x++) {
        if ((x - c) * (x - c) + (y - c) * (y - c) < 44 * 44) pc.clearPx(x, y);
      }
    }
    // 4 Cardinal Glowing Sun-Nodes on the Outer Orrery
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      pc.shadedEllipse(c + Math.cos(ang) * 49, c + Math.sin(ang) * 49, 6, 6, cyan);
      pc.px(c + Math.cos(ang) * 49, c + Math.sin(ang) * 49, '#ffffff');
    }
    pc.autoOutline('#090b14');
  });
  blitSprite(g, outerRing, cx, cy - 44 + hover, 0.56, false, 0.5, 0.5, t * (enraged ? 1.1 : 0.48));

  // Layer 2: Counter-Rotating Inner 6-Blade Mandala Sun-Wings!
  const mandalaSpr = getCachedSprite(`pb2_aur_mandala_${enraged ? 1 : 0}`, 120, 120, (pc) => {
    const gold = makeRamp('#ffe066');
    const cyan = makeRamp('#7fe0ff');
    const c = 60;
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const tipX = c + Math.cos(ang) * 54;
      const tipY = c + Math.sin(ang) * 54;
      const lX = c + Math.cos(ang - 0.18) * 28;
      const lY = c + Math.sin(ang - 0.18) * 28;
      const rX = c + Math.cos(ang + 0.18) * 28;
      const rY = c + Math.sin(ang + 0.18) * 28;
      pc.shadedPoly([[c, c], [lX, lY], [tipX, tipY], [rX, rY]], i % 2 === 0 ? gold : cyan);
    }
    pc.autoOutline('#090b14');
  });
  blitSprite(g, mandalaSpr, cx, cy - 44 + hover, 0.54, false, 0.5, 0.5, -t * (enraged ? 1.45 : 0.65));

  // Layer 3: Gilded Porcelain-Masked Clockwork Seraph Body
  const bodySpr = getCachedSprite(`pb2_aur_body_${enraged ? 1 : 0}`, 88, 114, (pc) => {
    const cx0 = 44;
    const gold = makeRamp('#f2c14e');
    const royal = makeRamp('#243b78');
    const ivory = makeRamp('#f5f7ff');
    const cyan = makeRamp('#7fe0ff');

    // Tapered floating gilded mantle & lightning pendulum tail
    pc.shadedPoly([[cx0 - 20, 46], [cx0 + 20, 46], [cx0 + 26, 98], [cx0, 110], [cx0 - 26, 98]], royal);
    pc.shadedPoly([[cx0 - 14, 48], [cx0 + 14, 48], [cx0 + 18, 92], [cx0, 102], [cx0 - 18, 92]], gold);
    pc.shadedRect(cx0 - 16, 40, 32, 34, gold);
    // Glowing Chrono-Clock Dial in Chest
    pc.shadedEllipse(cx0, 56, 10, 10, makeRamp('#131b36'));
    pc.shadedEllipse(cx0, 56, 7, 7, cyan);
    pc.line(cx0, 56, cx0, 50, '#ffffff', 2);
    pc.line(cx0, 56, cx0 + 5, 56, '#ffe066', 2);

    // Sculpted Sun-Ray Porcelain Archon Mask
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI + (i * Math.PI) / 9;
      pc.line(cx0, 22, cx0 + Math.cos(ang) * 24, 22 + Math.sin(ang) * 24, gold.light, 2);
    }
    pc.shadedEllipse(cx0, 24, 11, 13, ivory);
    pc.rect(cx0 - 7, 21, 5, 3, '#090b14');
    pc.rect(cx0 + 2, 21, 5, 3, '#090b14');
    pc.rect(cx0 - 6, 22, 3, 1, cyan.glint);
    pc.rect(cx0 + 3, 22, 3, 1, cyan.glint);
    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, bodySpr, cx, cy + hover, 0.56, f < 0, 0.5, 0.96);

  // Layer 4: Twin Levitating Crackling Temporal Sabers
  const saberSpr = getCachedSprite('pb2_aur_saber', 28, 86, (pc) => {
    const gold = makeRamp('#f2c14e');
    const cyan = makeRamp('#7fe0ff');
    pc.shadedPoly([[14, 3], [21, 20], [18, 64], [10, 64], [7, 20]], cyan);
    pc.vline(14, 7, 54, '#ffffff');
    pc.shadedRect(5, 63, 18, 5, gold);
    pc.shadedRect(12, 68, 4, 12, makeRamp('#24386e'));
    pc.circle(14, 81, 3, gold.light);
    pc.autoOutline('#090b14');
  });
  const sAng = ((e.wind || 0) > 0 ? -1.15 : Math.sin(t * 4.2) * 0.28) * f;
  blitSprite(g, saberSpr, cx + f * 30, cy - 34 + hover, 0.52, f < 0, 0.5, 0.78, sAng - 0.32 * f);
  blitSprite(g, saberSpr, cx - f * 28, cy - 32 + hover, 0.52, f > 0, 0.5, 0.78, -sAng + 0.55 * f);
}

/* ============================================================================
   RELIQUARY OF ECHOES — 5 BESPOKE MULTI-LAYER PIXEL-ART RAID BOSSES
   ============================================================================ */

function drawReliquaryWarden(
  g: CanvasRenderingContext2D,
  e: any,
  t: number,
  cx: number,
  cy: number,
  f: number,
  phase: number
) {
  const step = Math.sin(t * 3.6) * 2.5;
  const immune = !!e.raidImmune;

  // Sluice-gate water vapor & floodgate barrier halo
  if (immune || phase >= 2) {
    g.save();
    g.strokeStyle = immune ? 'rgba(56, 189, 248, 0.85)' : 'rgba(14, 165, 233, 0.45)';
    g.lineWidth = immune ? 3 : 1.5;
    g.beginPath();
    g.arc(cx, cy - 34, immune ? 42 + Math.sin(t * 7) * 3 : 36, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }

  const bodySpr = getCachedSprite(`req_warden_v1_${phase}`, 108, 122, (pc) => {
    const cx0 = 54;
    const iron = makeRamp('#3d5166');
    const rust = makeRamp('#6e4835');
    const cyan = makeRamp(phase >= 2 ? '#38bdf8' : '#7fe0ff');
    const brass = makeRamp('#c9973e');

    // Heavy iron floodgate backplate & twin pressure pipes
    pc.shadedRect(cx0 - 26, 20, 52, 56, iron);
    pc.shadedRect(cx0 - 30, 12, 8, 30, brass);
    pc.shadedRect(cx0 + 22, 12, 8, 30, brass);
    // Barnacle-crusted iron pauldrons
    pc.shadedEllipse(cx0 - 28, 42, 13, 11, rust);
    pc.shadedEllipse(cx0 + 28, 42, 13, 11, rust);
    // Armored pillar legs
    pc.shadedRect(cx0 - 18, 76, 14, 34, iron);
    pc.shadedRect(cx0 + 4, 76, 14, 34, iron);
    pc.shadedRect(cx0 - 20, 102, 18, 10, rust);
    pc.shadedRect(cx0 + 2, 102, 18, 10, rust);
    // Torso vault door with glowing sluice-valve core
    pc.shadedRect(cx0 - 20, 34, 40, 44, iron);
    pc.shadedEllipse(cx0, 55, 11, 11, makeRamp('#0e1c2b'));
    pc.shadedEllipse(cx0, 55, 7, 7, cyan);
    pc.line(cx0 - 8, 55, cx0 + 8, 55, brass.light, 2);
    pc.line(cx0, 47, cx0, 63, brass.light, 2);
    // Diving-helm Great-Visor with 3 vertical sluice bars
    pc.shadedEllipse(cx0, 24, 13, 13, brass);
    pc.shadedRect(cx0 - 9, 20, 18, 8, makeRamp('#081421'));
    pc.hline(cx0 - 7, 23, 14, cyan.glint);
    pc.vline(cx0 - 3, 20, 8, brass.dark);
    pc.vline(cx0 + 3, 20, 8, brass.dark);
    pc.applyPixelBevel(0.22);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, bodySpr, cx, cy + step * 0.4, 0.58, f < 0, 0.5, 0.96);

  // Colossal Floodgate Halberd / Sluice-Key Polearm
  const wepSpr = getCachedSprite('req_warden_halberd', 42, 106, (pc) => {
    const iron = makeRamp('#5e738c');
    const cyan = makeRamp('#38bdf8');
    const brass = makeRamp('#d4a146');
    pc.shadedRect(18, 10, 5, 90, makeRamp('#3b2b20'));
    pc.shadedPoly([[20, 8], [38, 18], [34, 44], [20, 38]], iron);
    pc.line(37, 18, 33, 42, cyan.glint, 2);
    pc.shadedPoly([[18, 16], [5, 22], [18, 30]], brass);
    pc.circle(20, 8, 4, cyan.light);
    pc.autoOutline('#090b14');
  });
  const wAng = ((e.wind || 0) > 0 ? -1.1 : Math.sin(t * 2.8) * 0.16) * f;
  blitSprite(g, wepSpr, cx + f * 24, cy - 28, 0.56, f < 0, 0.5, 0.72, wAng);
}

function drawReliquaryTwins(
  g: CanvasRenderingContext2D,
  e: any,
  t: number,
  cx: number,
  cy: number,
  f: number,
  phase: number
) {
  const hoverA = -5 + Math.sin(t * 3.4) * 4;
  const hoverB = -5 + Math.cos(t * 3.4) * 4;
  const mirrored = !!e.raidMirrorShield;

  // Floating silver mirror frame & refraction prism between the twins
  g.save();
  g.strokeStyle = mirrored ? 'rgba(192, 132, 252, 0.92)' : 'rgba(167, 139, 250, 0.5)';
  g.lineWidth = mirrored ? 2.5 : 1.5;
  g.beginPath();
  g.ellipse(cx, cy - 36, 36, 20, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  const buildTwin = (key: string, primary: string, trim: string, eyeCol: string) =>
    getCachedSprite(`req_twin_${key}_v1`, 68, 98, (pc) => {
      const cx0 = 34;
      const robe = makeRamp(primary);
      const silver = makeRamp(trim);
      const skin = makeRamp('#dde6f7');
      // Flowing ethereal mirror-silk mantle
      pc.shadedPoly([[cx0 - 14, 34], [cx0 + 14, 34], [cx0 + 22, 86], [cx0, 94], [cx0 - 22, 86]], robe);
      pc.shadedPoly([[cx0 - 8, 36], [cx0 + 8, 36], [cx0 + 11, 78], [cx0, 86], [cx0 - 11, 78]], silver);
      // Mirror-shard shoulder halo
      pc.shadedPoly([[cx0 - 26, 26], [cx0 - 12, 34], [cx0 - 18, 46]], silver);
      pc.shadedPoly([[cx0 + 26, 26], [cx0 + 12, 34], [cx0 + 18, 46]], silver);
      // Porcelain crescent mask & twin crown horns
      pc.shadedEllipse(cx0, 22, 10, 12, skin);
      pc.shadedPoly([[cx0 - 9, 14], [cx0 - 15, 4], [cx0 - 3, 12]], silver);
      pc.shadedPoly([[cx0 + 9, 14], [cx0 + 15, 4], [cx0 + 3, 12]], silver);
      pc.rect(cx0 - 6, 20, 4, 2, eyeCol);
      pc.rect(cx0 + 2, 20, 4, 2, eyeCol);
      pc.applyPixelBevel(0.18);
      pc.autoOutline('#090b14');
    });

  const vespera = buildTwin('vespera', '#5b21b6', '#c084fc', '#6ee7ff');
  const nyx = buildTwin('nyx', '#1e293b', '#e879f9', '#f43f5e');

  blitSprite(g, vespera, cx - 16 * f, cy + hoverA, 0.56, f < 0, 0.5, 0.96);
  blitSprite(g, nyx, cx + 16 * f, cy + hoverB, 0.56, f > 0, 0.5, 0.96);

  // Orbiting Prism Crystal between Vespera & Nyx
  const prismSpr = getCachedSprite(`req_twin_prism_${phase}`, 24, 32, (pc) => {
    const p = makeRamp('#e879f9');
    pc.shadedPoly([[12, 2], [21, 16], [12, 30], [3, 16]], p);
    pc.vline(12, 5, 22, '#ffffff');
    pc.autoOutline('#090b14');
  });
  blitSprite(g, prismSpr, cx, cy - 42 + Math.sin(t * 5) * 4, 0.55, false, 0.5, 0.5);
}

function drawReliquaryBellringer(
  g: CanvasRenderingContext2D,
  e: any,
  t: number,
  cx: number,
  cy: number,
  f: number,
  phase: number
) {
  const swing = Math.sin(t * 3.8) * 0.22;
  const bodySpr = getCachedSprite(`req_bellringer_v1_${phase}`, 116, 126, (pc) => {
    const cx0 = 58;
    const bronze = makeRamp('#8c6239');
    const verd = makeRamp('#3b7a6b');
    const robe = makeRamp('#2d1b2e');
    const fire = makeRamp('#fb923c');

    // Towering colossal cracked cathedral bell hoisted behind shoulders
    pc.shadedPoly([[cx0 - 28, 48], [cx0 - 20, 12], [cx0 + 20, 12], [cx0 + 28, 48], [cx0 + 34, 62], [cx0 - 34, 62]], bronze);
    pc.shadedPoly([[cx0 - 22, 46], [cx0 - 15, 16], [cx0 + 15, 16], [cx0 + 22, 46]], verd);
    // Glowing molten crack down the bell face
    pc.line(cx0 + 4, 18, cx0 - 2, 34, fire.glint, 2);
    pc.line(cx0 - 2, 34, cx0 + 6, 54, fire.light, 2);
    // Clapper hanging inside bell
    pc.shadedEllipse(cx0, 62, 6, 7, fire);

    // Hunched bell-monk body & iron chains
    pc.shadedPoly([[cx0 - 20, 56], [cx0 + 20, 56], [cx0 + 24, 114], [cx0 - 24, 114]], robe);
    pc.shadedRect(cx0 - 14, 64, 28, 22, bronze);
    pc.shadedEllipse(cx0, 48, 10, 10, makeRamp('#1b1320'));
    pc.rect(cx0 - 5, 47, 3, 2, '#fb923c');
    pc.rect(cx0 + 2, 47, 3, 2, '#fb923c');
    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, bodySpr, cx, cy, 0.58, f < 0, 0.5, 0.96);

  // Heavy bronze striker mallet
  const malletSpr = getCachedSprite('req_bell_mallet', 38, 76, (pc) => {
    const bronze = makeRamp('#b8793e');
    const fire = makeRamp('#fb923c');
    pc.shadedRect(17, 18, 4, 54, makeRamp('#422b1e'));
    pc.shadedRect(6, 6, 26, 16, bronze);
    pc.hline(8, 13, 22, fire.glint);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, malletSpr, cx + f * 24, cy - 22, 0.54, f < 0, 0.5, 0.8, swing * f);
}

function drawReliquaryChoir(
  g: CanvasRenderingContext2D,
  e: any,
  t: number,
  cx: number,
  cy: number,
  f: number,
  phase: number
) {
  const hover = -10 + Math.sin(t * 3.1) * 5;
  const bodySpr = getCachedSprite(`req_choir_v1_${phase}`, 118, 116, (pc) => {
    const cx0 = 59;
    const ivory = makeRamp('#e8e2d8');
    const rose = makeRamp('#d9468f');
    const gold = makeRamp('#e5b94c');
    const voidR = makeRamp('#1f1235');

    // Floating cathedral organ-pipe wings
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const h = 42 - Math.abs(i) * 7;
      pc.shadedRect(cx0 + i * 11 - 3, 46 - h / 2, 6, h, gold);
    }
    // Central gothic reliquary chassis
    pc.shadedPoly([[cx0, 12], [cx0 + 24, 42], [cx0 + 18, 92], [cx0, 106], [cx0 - 18, 92], [cx0 - 24, 42]], voidR);
    pc.shadedPoly([[cx0, 18], [cx0 + 18, 44], [cx0 + 12, 86], [cx0, 96], [cx0 - 12, 86], [cx0 - 18, 44]], ivory);

    // Central Blazing Weeping Eye
    pc.shadedEllipse(cx0, 52, 13, 10, makeRamp('#090412'));
    pc.shadedEllipse(cx0, 52, 8, 8, rose);
    pc.circle(cx0, 52, 3.5, '#ffffff');
    // Tears of violet light
    pc.vline(cx0 - 5, 62, 16, '#f472b6');
    pc.vline(cx0 + 5, 62, 16, '#f472b6');

    // Crown of 3 weeping porcelain choir masks
    for (const mx of [-16, 0, 16]) {
      const my = mx === 0 ? 22 : 30;
      pc.shadedEllipse(cx0 + mx, my, 6, 7, ivory);
      pc.px(cx0 + mx - 2, my - 1, '#090b14');
      pc.px(cx0 + mx + 2, my - 1, '#090b14');
      pc.rect(cx0 + mx - 2, my + 2, 4, 2, '#f43f5e');
    }
    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, bodySpr, cx, cy + hover, 0.58, f < 0, 0.5, 0.94);

  // Orbiting harmonic incense censers
  for (let i = 0; i < 3; i++) {
    const a = t * 2.1 + (i * Math.PI * 2) / 3;
    const ox = cx + Math.cos(a) * 38;
    const oy = cy - 38 + hover + Math.sin(a) * 16;
    g.save();
    g.fillStyle = '#f472b6';
    g.beginPath();
    g.arc(ox, oy, 4, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(244, 114, 182, 0.5)';
    g.stroke();
    g.restore();
  }
}

function drawReliquaryHeart(
  g: CanvasRenderingContext2D,
  e: any,
  t: number,
  cx: number,
  cy: number,
  f: number,
  phase: number
) {
  const pulse = 1 + Math.sin(t * (phase >= 3 ? 8 : 4.5)) * 0.05;
  const hover = -10 + Math.sin(t * 2.5) * 4;

  // Rotating bronze-and-abyssal astrolabe gyroscope rings behind the Heart
  g.save();
  g.translate(cx, cy - 42 + hover);
  g.strokeStyle = phase >= 3 ? 'rgba(244, 63, 94, 0.85)' : 'rgba(251, 191, 36, 0.72)';
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(0, 0, 44, 16, t * 0.9, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(56, 189, 248, 0.7)';
  g.lineWidth = 2.2;
  g.beginPath();
  g.ellipse(0, 0, 44, 16, -t * 1.1 + 1.1, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  const bodySpr = getCachedSprite(`req_heart_v1_${phase}`, 124, 128, (pc) => {
    const cx0 = 62;
    const coreCol = phase >= 3 ? '#f43f5e' : phase === 2 ? '#38bdf8' : '#fbbf24';
    const core = makeRamp(coreCol);
    const obs = makeRamp('#1b2238');
    const gold = makeRamp('#d4a146');

    // Abyssal leviathan rib-cage carapace cradling the crystalline heart
    for (let i = 0; i < 4; i++) {
      const ry = 32 + i * 14;
      pc.shadedPoly([[cx0 - 18, ry], [cx0 - 44 + i * 4, ry - 8], [cx0 - 38 + i * 4, ry + 6]], obs);
      pc.shadedPoly([[cx0 + 18, ry], [cx0 + 44 - i * 4, ry - 8], [cx0 + 38 - i * 4, ry + 6]], obs);
    }
    // Hanging crystalline conduit tendrils
    pc.shadedPoly([[cx0 - 14, 76], [cx0 - 8, 114], [cx0 - 2, 82]], obs);
    pc.shadedPoly([[cx0 + 14, 76], [cx0 + 8, 114], [cx0 + 2, 82]], obs);
    pc.shadedPoly([[cx0 - 5, 82], [cx0, 122], [cx0 + 5, 82]], core);

    // Colossal faceted Abyssal Heart crystal
    pc.shadedPoly([[cx0, 12], [cx0 + 24, 38], [cx0 + 18, 76], [cx0, 92], [cx0 - 18, 76], [cx0 - 24, 38]], core);
    pc.shadedPoly([[cx0, 22], [cx0 + 12, 42], [cx0, 74], [cx0 - 12, 42]], makeRamp('#fff7ed'));
    // Gilded sealing bands across the heart
    pc.shadedRect(cx0 - 24, 44, 48, 5, gold);
    pc.shadedRect(cx0 - 20, 62, 40, 4, gold);
    // Central abyssal slit eye inside the core
    pc.shadedEllipse(cx0, 52, 5, 10, makeRamp('#090412'));
    pc.vline(cx0, 45, 14, '#ffffff');

    pc.applyPixelBevel(0.22);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, bodySpr, cx, cy + hover, 0.58 * pulse, f < 0, 0.5, 0.92);
}

export function drawReliquaryBossArt(g: CanvasRenderingContext2D, e: any, t: number) {
  const cx = Math.round(e.x);
  const cy = Math.round(e.y);
  const f = (e.vx || 0) < -2 ? -1 : 1;
  const rid = String(e.reliquaryBossId || e.spr || e.bossId || e.pinnacleBossId || 'reliquary_warden');
  const hpPct = e.max > 0 ? e.hp / e.max : 1;
  const phase = e.phase || (hpPct < 0.34 ? 3 : hpPct < 0.67 ? 2 : 1);

  g.save();
  g.fillStyle = 'rgba(0,0,0,0.5)';
  g.beginPath();
  g.ellipse(cx, cy, 42, 7.5, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  if (rid.includes('twins')) {
    drawReliquaryTwins(g, e, t, cx, cy, f, phase);
  } else if (rid.includes('bellringer')) {
    drawReliquaryBellringer(g, e, t, cx, cy, f, phase);
  } else if (rid.includes('choir')) {
    drawReliquaryChoir(g, e, t, cx, cy, f, phase);
  } else if (rid.includes('heart')) {
    drawReliquaryHeart(g, e, t, cx, cy, f, phase);
  } else {
    drawReliquaryWarden(g, e, t, cx, cy, f, phase);
  }
}

export function drawReliquaryBossPreview(canvas: HTMLCanvasElement, reliquaryBossId: string, t = 0) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  const bgTop = reliquaryBossId.includes('twins')
    ? '#1f1030'
    : reliquaryBossId.includes('bellringer')
      ? '#2b1810'
      : reliquaryBossId.includes('choir')
        ? '#291026'
        : reliquaryBossId.includes('heart')
          ? '#241a0d'
          : '#0d1f2e';
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, '#090b14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 128, h / 116);
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;
  drawReliquaryBossArt(
    ctx,
    {
      x: Math.round(w / (2 * scale)),
      y: Math.round((h - 8) / scale),
      vx: 1,
      hp: 100,
      max: 100,
      phase: 1,
      wind: 0,
      reliquaryBossId,
    },
    t
  );
  ctx.restore();
}

export function drawPinnacleBossArt(g: CanvasRenderingContext2D, e: any, t: number) {
  const rawId = String(e.reliquaryBossId || e.pinnacleBossId || e.bossId || e.id || '');
  if (rawId.startsWith('reliquary_')) {
    drawReliquaryBossArt(g, e, t);
    return;
  }
  const cx = Math.round(e.x);
  const cy = Math.round(e.y);
  const f = (e.vx || 0) < -2 ? -1 : 1;
  const pid = normalizePinnacleId(e.pinnacleBossId || e.bossId || e.id);
  const hpPct = e.max > 0 ? e.hp / e.max : 1;
  const phase = e.phase || (hpPct < 0.33 ? 3 : hpPct < 0.66 ? 2 : 1);

  // Boss ground shadow sized per boss silhouette
  const shW = pid === 'vaelor' ? 46 : pid === 'nyxara' ? 42 : pid === 'malakor' ? 44 : pid === 'vexarion' ? 32 : 38;
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.48)';
  g.beginPath();
  g.ellipse(cx, cy, shW, 7, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  if (pid === 'vaelor') {
    drawVaelor(g, e, t, cx, cy, f, phase);
  } else if (pid === 'nyxara') {
    drawNyxara(g, e, t, cx, cy, f, phase);
  } else if (pid === 'malakor') {
    drawMalakor(g, e, t, cx, cy, f, phase);
  } else if (pid === 'vexarion') {
    drawVexarion(g, e, t, cx, cy, f, phase);
  } else {
    drawAurelius(g, e, t, cx, cy, f, phase);
  }
}

/**
 * Renders a crisp miniature pixel-art Pinnacle Boss portrait onto a UI preview
 * canvas (used in the Endgame Atlas Pinnacle Bosses cards!).
 */
export function drawPinnacleBossPreview(canvas: HTMLCanvasElement, pinnacleBossId: string, t = 0) {
  if (String(pinnacleBossId || '').startsWith('reliquary_')) {
    drawReliquaryBossPreview(canvas, pinnacleBossId, t);
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  const pid = normalizePinnacleId(pinnacleBossId);

  const bgTop =
    pid === 'vaelor'
      ? '#26110e'
      : pid === 'nyxara'
        ? '#0d1d2e'
        : pid === 'malakor'
          ? '#1e0c2b'
          : pid === 'vexarion'
            ? '#13162b'
            : '#241c0d';
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, '#090b14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  const scale = Math.min(w / 128, h / 112);
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;
  drawPinnacleBossArt(
    ctx,
    {
      x: Math.round(w / (2 * scale)),
      y: Math.round((h - 10) / scale),
      vx: 1,
      hp: 100,
      max: 100,
      phase: 1,
      wind: 0,
      pinnacleBossId
    },
    t
  );
  ctx.restore();
}
