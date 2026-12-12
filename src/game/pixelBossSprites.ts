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
  const step = Math.sin(t * 3.4) * 2.5;
  const immune = !!e.raidImmune;
  const wind = e.wind || 0;
  const isPreview = !!e._isPreview;

  // 1. Heavy taut anchor chains fusing Thalassar to the floodgate walls/ceiling
  if (!isPreview) {
    g.save();
    const chainSpreadX = 136;
    const chainTopY = cy - 148;
    // Left & right dorsal chains (Phase 2 snaps right chain; Phase 3 leaves both thrashing loose!)
    const drawHeavyChain = (x1: number, y1: number, x2: number, y2: number, slack: number, col: string) => {
      g.strokeStyle = col;
      g.lineWidth = 3.2;
      g.setLineDash([7, 4]);
      g.beginPath();
      g.moveTo(x1, y1);
      g.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 + slack, x2, y2);
      g.stroke();
      g.setLineDash([]);
    };
    if (phase === 1) {
      drawHeavyChain(cx - 26, cy - 68, cx - chainSpreadX, chainTopY, 16, 'rgba(180, 140, 72, 0.72)');
      drawHeavyChain(cx + 26, cy - 68, cx + chainSpreadX, chainTopY, 16, 'rgba(180, 140, 72, 0.72)');
      drawHeavyChain(cx - 28, cy - 36, cx - chainSpreadX - 24, cy - 64, 22, 'rgba(100, 116, 139, 0.58)');
      drawHeavyChain(cx + 28, cy - 36, cx + chainSpreadX + 24, cy - 64, 22, 'rgba(100, 116, 139, 0.58)');
    } else if (phase === 2) {
      // Left chains taut, right chain snapped & whipping live in the current
      drawHeavyChain(cx - 26, cy - 68, cx - chainSpreadX, chainTopY, 12, 'rgba(212, 168, 79, 0.78)');
      const whipX = cx + 62 + Math.sin(t * 7.5) * 24;
      const whipY = cy - 18 + Math.cos(t * 6.2) * 16;
      drawHeavyChain(cx + 26, cy - 64, whipX, whipY, 26, 'rgba(56, 189, 248, 0.78)');
    } else {
      // Phase 3: both massive chains sheared off and whipping violently with sparks
      const wL = Math.sin(t * 8.4) * 26;
      const wR = Math.cos(t * 8.8) * 26;
      drawHeavyChain(cx - 24, cy - 66, cx - 72 + wL, cy - 16 + Math.abs(wL) * 0.5, 22, 'rgba(251, 191, 36, 0.85)');
      drawHeavyChain(cx + 24, cy - 66, cx + 72 + wR, cy - 16 + Math.abs(wR) * 0.5, 22, 'rgba(56, 189, 248, 0.85)');
    }
    g.restore();
  }

  // 2. Pressurized floodgate barrier & live steam vents (Phase 2+ blows armor & vents pressurized steam!)
  g.save();
  if (immune) {
    const pulse = 54 + Math.sin(t * 7) * 4;
    g.strokeStyle = 'rgba(56, 189, 248, 0.88)';
    g.lineWidth = 3.2;
    g.beginPath();
    g.arc(cx, cy - 46, pulse, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(224, 242, 254, 0.45)';
    g.lineWidth = 1.4;
    g.setLineDash([10, 6]);
    g.beginPath();
    g.arc(cx, cy - 46, pulse + 8, t * 1.4, t * 1.4 + Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
  }
  if (phase >= 2) {
    // Live venting steam/hydro plumes jetting out of blown armor seams
    const jetCount = phase >= 3 ? 6 : 3;
    for (let j = 0; j < jetCount; j++) {
      const side = j % 2 === 0 ? -1 : 1;
      const prog = ((t * 2.4 + j * 0.37) % 1);
      const jx = cx + side * (22 + prog * 34);
      const jy = cy - 78 - prog * 38;
      g.fillStyle = phase >= 3
        ? `rgba(251, 191, 36, ${(0.55 * (1 - prog)).toFixed(2)})`
        : `rgba(125, 211, 252, ${(0.52 * (1 - prog)).toFixed(2)})`;
      g.beginPath();
      g.arc(jx, jy, 4 + prog * 7, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();

  // 3. Larger pixel-budget Warden sprite with TRUE phase silhouette transformations (164 x 156)
  const bodySpr = getCachedSprite(`req_warden_v2_p${phase}`, 164, 156, (pc) => {
    const cx0 = 82;
    const iron = makeRamp('#33475b');
    const darkIron = makeRamp('#1c2a38');
    const rust = makeRamp('#6e4430');
    const brass = makeRamp('#c9953b');
    const hydro = makeRamp(phase >= 3 ? '#fbbf24' : '#38bdf8');
    const brightCore = makeRamp(phase >= 3 ? '#fef08a' : '#bae6fd');

    // Towering dorsal floodgate superstructure & pressure pistons fused to back
    pc.shadedRect(cx0 - 38, 22, 76, 70, darkIron);
    // Twin dorsal pressure stacks (intact in P1, right sheared in P2, both blown ragged in P3)
    if (phase === 1) {
      pc.shadedRect(cx0 - 44, 6, 12, 46, brass);
      pc.shadedRect(cx0 + 32, 6, 12, 46, brass);
      pc.shadedRect(cx0 - 47, 4, 18, 6, iron);
      pc.shadedRect(cx0 + 29, 4, 18, 6, iron);
    } else if (phase === 2) {
      pc.shadedRect(cx0 - 44, 8, 12, 44, brass);
      pc.shadedPoly([[cx0 + 32, 50], [cx0 + 44, 50], [cx0 + 45, 22], [cx0 + 38, 28], [cx0 + 31, 18]], brass);
      pc.shadedEllipse(cx0 + 38, 24, 5, 5, hydro);
    } else {
      pc.shadedPoly([[cx0 - 44, 52], [cx0 - 32, 52], [cx0 - 30, 24], [cx0 - 38, 30], [cx0 - 45, 20]], rust);
      pc.shadedPoly([[cx0 + 32, 52], [cx0 + 44, 52], [cx0 + 46, 20], [cx0 + 38, 30], [cx0 + 30, 24]], rust);
      pc.shadedEllipse(cx0 - 38, 22, 6, 6, hydro);
      pc.shadedEllipse(cx0 + 38, 22, 6, 6, hydro);
    }

    // Massive hydraulic pillar legs & riveted iron flood-boots
    pc.shadedRect(cx0 - 28, 96, 20, 44, iron);
    pc.shadedRect(cx0 + 8, 96, 20, 44, iron);
    pc.shadedRect(cx0 - 32, 130, 26, 16, rust);
    pc.shadedRect(cx0 + 6, 130, 26, 16, rust);
    pc.shadedRect(cx0 - 26, 108, 16, 6, brass);
    pc.shadedRect(cx0 + 10, 108, 16, 6, brass);

    // Shoulder bulkhead pauldrons — visibly blown off across phases!
    if (phase === 1) {
      // Full monumental bolted iron floodgate shields on BOTH shoulders
      pc.shadedPoly([[cx0 - 62, 42], [cx0 - 28, 30], [cx0 - 24, 72], [cx0 - 58, 76]], iron);
      pc.shadedPoly([[cx0 + 62, 42], [cx0 + 28, 30], [cx0 + 24, 72], [cx0 + 58, 76]], iron);
      pc.shadedRect(cx0 - 58, 48, 30, 5, brass);
      pc.shadedRect(cx0 + 28, 48, 30, 5, brass);
      pc.shadedRect(cx0 - 54, 62, 24, 4, rust);
      pc.shadedRect(cx0 + 30, 62, 24, 4, rust);
    } else if (phase === 2) {
      // Left bulkhead intact; RIGHT bulkhead blasted away exposing glowing hydro-pistons & jagged steel ribs
      pc.shadedPoly([[cx0 - 62, 42], [cx0 - 28, 30], [cx0 - 24, 72], [cx0 - 58, 76]], iron);
      pc.shadedRect(cx0 - 58, 48, 30, 5, brass);
      pc.shadedPoly([[cx0 + 28, 36], [cx0 + 50, 42], [cx0 + 44, 64], [cx0 + 26, 66]], darkIron);
      pc.shadedRect(cx0 + 32, 44, 16, 5, hydro);
      pc.shadedRect(cx0 + 30, 54, 14, 4, hydro);
      pc.line(cx0 + 28, 36, cx0 + 54, 34, brass.light, 2);
    } else {
      // Phase 3: BOTH bulkheads blown off -> jagged splayed dynamo ribs & blazing vents!
      pc.shadedPoly([[cx0 - 26, 36], [cx0 - 58, 28], [cx0 - 46, 50], [cx0 - 60, 66], [cx0 - 26, 68]], darkIron);
      pc.shadedPoly([[cx0 + 26, 36], [cx0 + 58, 28], [cx0 + 46, 50], [cx0 + 60, 66], [cx0 + 26, 68]], darkIron);
      pc.shadedRect(cx0 - 50, 42, 22, 6, hydro);
      pc.shadedRect(cx0 + 28, 42, 22, 6, hydro);
      pc.shadedRect(cx0 - 46, 56, 18, 5, brightCore);
      pc.shadedRect(cx0 + 28, 56, 18, 5, brightCore);
    }

    // Torso Bulkhead Vault -> Cracked Open (P2) -> Exposed Roaring Hydro-Dynamo Core (P3)
    if (phase === 1) {
      pc.shadedRect(cx0 - 30, 42, 60, 58, iron);
      pc.shadedEllipse(cx0, 70, 16, 16, darkIron);
      pc.shadedEllipse(cx0, 70, 10, 10, hydro);
      pc.line(cx0 - 14, 70, cx0 + 14, 70, brass.light, 3);
      pc.line(cx0, 56, cx0, 84, brass.light, 3);
    } else if (phase === 2) {
      pc.shadedRect(cx0 - 30, 42, 60, 58, iron);
      // Vault door cracked ajar with diagonal hydro-light fissure
      pc.shadedPoly([[cx0 - 16, 48], [cx0 + 18, 52], [cx0 + 14, 92], [cx0 - 18, 86]], darkIron);
      pc.shadedEllipse(cx0, 70, 14, 15, hydro);
      pc.shadedEllipse(cx0, 70, 7, 8, brightCore);
      pc.line(cx0 - 18, 52, cx0 + 20, 88, brass.light, 2);
    } else {
      // Phase 3: Chest vault sheared open -> bare hydro-dynamo furnace behind iron ribs
      pc.shadedRect(cx0 - 32, 42, 64, 58, darkIron);
      pc.shadedEllipse(cx0, 70, 23, 22, hydro);
      pc.shadedEllipse(cx0, 70, 14, 14, brightCore);
      pc.circle(cx0, 70, 7, '#ffffff');
      // 3 jagged curved iron cage ribs across the blazing core
      for (const ry of [54, 70, 86]) {
        pc.shadedRect(cx0 - 30, ry - 2, 18, 4, iron);
        pc.shadedRect(cx0 + 12, ry - 2, 18, 4, iron);
      }
    }

    // Colossal Deep-Diving Floodgate Great-Helm (crown plates split apart in P3)
    pc.shadedEllipse(cx0, 28, 18, 17, brass);
    if (phase >= 3) {
      pc.shadedPoly([[cx0 - 18, 18], [cx0 - 28, 4], [cx0 - 8, 14]], brass);
      pc.shadedPoly([[cx0 + 18, 18], [cx0 + 28, 4], [cx0 + 8, 14]], brass);
    }
    pc.shadedRect(cx0 - 13, 22, 26, 11, makeRamp('#06111c'));
    pc.hline(cx0 - 11, 27, 22, brightCore.glint);
    pc.hline(cx0 - 10, 28, 20, hydro.light);
    pc.vline(cx0 - 5, 22, 11, brass.dark);
    pc.vline(cx0 + 5, 22, 11, brass.dark);

    pc.applyPixelBevel(0.22);
    pc.autoOutline('#080b12');
  });
  blitSprite(g, bodySpr, cx, cy + step * 0.4, 0.64, f < 0, 0.5, 0.96);

  // 4. Colossal Floodgate Cleaver-Halberd + Live Hydraulic Attack Overlay
  const wepSpr = getCachedSprite(`req_warden_halberd_v2_p${phase}`, 58, 132, (pc) => {
    const iron = makeRamp('#5a718a');
    const glow = makeRamp(phase >= 3 ? '#fbbf24' : '#38bdf8');
    const brass = makeRamp('#d4a146');
    pc.shadedRect(24, 12, 7, 114, makeRamp('#33241a'));
    pc.shadedRect(22, 46, 11, 8, brass);
    pc.shadedRect(22, 86, 11, 6, brass);
    // Giant notched floodgate cleaver blade
    pc.shadedPoly([[28, 10], [54, 22], [50, 58], [28, 48]], iron);
    pc.line(52, 23, 48, 56, glow.glint, 3);
    // Counter-hook fluke on rear of halberd
    pc.shadedPoly([[24, 20], [6, 30], [14, 42], [24, 38]], brass);
    pc.circle(27, 10, 5, glow.light);
    pc.autoOutline('#080b12');
  });
  const wAng = (wind > 0 ? -1.25 - Math.sin(t * 22) * 0.08 : Math.sin(t * 2.6) * 0.16) * f;
  blitSprite(g, wepSpr, cx + f * 34, cy - 38, 0.62, f < 0, 0.5, 0.72, wAng);

  // Attack telegraph hydraulic arc when winding up
  if (wind > 0) {
    g.save();
    g.strokeStyle = phase >= 3 ? 'rgba(251, 191, 36, 0.85)' : 'rgba(56, 189, 248, 0.85)';
    g.lineWidth = 3.5;
    g.beginPath();
    g.arc(cx + f * 24, cy - 42, 46 + Math.sin(t * 24) * 5, f > 0 ? -1.4 : Math.PI - 0.6, f > 0 ? 0.6 : Math.PI + 1.4);
    g.stroke();
    g.restore();
  }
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
  const hoverA = -7 + Math.sin(t * 3.2) * 4.5;
  const hoverB = -7 + Math.cos(t * 3.2) * 4.5;
  const mirrored = !!e.raidMirrorShield;
  const wind = e.wind || 0;

  // 1. Phase 3 Fractured Mirror Starburst Halo & Live Refraction Prism Beams behind Twins
  g.save();
  if (phase >= 3) {
    g.translate(cx, cy - 52);
    g.rotate(t * 0.45);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rIn = 26;
      const rOut = i % 2 === 0 ? 64 : 48;
      g.fillStyle = i % 2 === 0 ? 'rgba(226, 232, 240, 0.24)' : 'rgba(232, 121, 249, 0.26)';
      g.beginPath();
      g.moveTo(Math.cos(a - 0.14) * rIn, Math.sin(a - 0.14) * rIn);
      g.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      g.lineTo(Math.cos(a + 0.14) * rIn, Math.sin(a + 0.14) * rIn);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      g.lineWidth = 1;
      g.stroke();
    }
    g.restore();
    g.save();
  }

  // Silver-obsidian mirror refraction plane linking Vespera & Nyx
  g.strokeStyle = mirrored ? 'rgba(232, 121, 249, 0.94)' : 'rgba(148, 197, 232, 0.56)';
  g.lineWidth = mirrored ? 3 : 1.8;
  g.beginPath();
  g.ellipse(cx, cy - 46, 48, 22, 0, 0, Math.PI * 2);
  g.stroke();
  if (mirrored || phase >= 2) {
    // Live shimmering beam linking the twins through the center mirror prism
    g.strokeStyle = mirrored ? 'rgba(103, 232, 249, 0.78)' : 'rgba(192, 132, 252, 0.52)';
    g.lineWidth = mirrored ? 2.5 : 1.4;
    g.beginPath();
    g.moveTo(cx - 26 * f, cy - 52 + hoverA);
    g.lineTo(cx, cy - 56 + Math.sin(t * 5) * 4);
    g.lineTo(cx + 26 * f, cy - 52 + hoverB);
    g.stroke();
  }
  g.restore();

  // 2. VESPERA — Distinct Tall Lunar-Silver Sovereign (Asymmetrical Crescent Blade-Cloak & Mirror Greatsword)
  const vesperaSpr = getCachedSprite(`req_twin_vespera_v2_p${phase}`, 92, 124, (pc) => {
    const cx0 = 46;
    const silver = makeRamp('#cbd5e1');
    const mirror = makeRamp('#7dd3fc');
    const indigo = makeRamp('#312e81');
    const ivory = makeRamp('#f1f5f9');

    // Asymmetrical sweeping crescent mirror-cloak flared dramatically to left
    pc.shadedPoly([
      [cx0 - 12, 36], [cx0 + 16, 38], [cx0 + 22, 108],
      [cx0 - 4, 118], [cx0 - 38, 104], [cx0 - 30, 62]
    ], indigo);
    // Polished liquid-silver mirror panel down center
    pc.shadedPoly([
      [cx0 - 8, 38], [cx0 + 10, 38], [cx0 + 12, 98], [cx0 - 2, 110], [cx0 - 16, 94]
    ], silver);
    // Diagonal specular reflection bands across mirror mantle
    pc.line(cx0 - 12, 54, cx0 + 10, 44, '#ffffff', 2);
    pc.line(cx0 - 14, 78, cx0 + 10, 66, mirror.glint, 2);
    // Tall sweeping crescent shoulder-wing (left side only — unmistakable silhouette!)
    pc.shadedPoly([[cx0 - 14, 42], [cx0 - 42, 14], [cx0 - 34, 46], [cx0 - 18, 56]], mirror);
    if (phase >= 2) {
      // Phase 2+: Orbiting upper silver mirror shards flaring from crown
      pc.shadedPoly([[cx0 + 18, 28], [cx0 + 38, 14], [cx0 + 28, 42]], silver);
    }
    // Regal porcelain crescent mask & sweeping lunar crown
    pc.shadedEllipse(cx0, 26, 11, 13, ivory);
    pc.shadedPoly([[cx0 - 12, 18], [cx0 - 22, 2], [cx0 - 4, 14]], mirror);
    pc.shadedPoly([[cx0 + 12, 18], [cx0 + 22, 2], [cx0 + 4, 14]], mirror);
    pc.rect(cx0 - 7, 24, 5, 2, '#38bdf8');
    pc.rect(cx0 + 2, 24, 5, 2, '#38bdf8');
    // Curved Silver Mirror-Greatsword held upright at right flank
    pc.shadedPoly([[cx0 + 24, 8], [cx0 + 31, 18], [cx0 + 27, 84], [cx0 + 21, 84]], silver);
    pc.vline(cx0 + 26, 14, 66, '#ffffff');
    pc.shadedRect(cx0 + 18, 82, 14, 4, mirror);
    pc.applyPixelBevel(0.18);
    pc.autoOutline('#080b12');
  });

  // 3. NYX — Distinct Jagged Obsidian-Prism Wraith (Split Shard-Tails, Inverted Prism Mask & Twin Daggers)
  const nyxSpr = getCachedSprite(`req_twin_nyx_v2_p${phase}`, 92, 124, (pc) => {
    const cx0 = 46;
    const obs = makeRamp('#1e1b2e');
    const plum = makeRamp('#7e22ce');
    const prism = makeRamp('#e879f9');
    const rose = makeRamp('#f43f5e');

    // Jagged split obsidian-glass coat tails (hollow inverted-V silhouette, opposite of Vespera!)
    pc.shadedPoly([[cx0 - 18, 40], [cx0 - 4, 40], [cx0 - 14, 114], [cx0 - 34, 96]], obs);
    pc.shadedPoly([[cx0 + 4, 40], [cx0 + 18, 40], [cx0 + 34, 96], [cx0 + 14, 114]], obs);
    pc.shadedPoly([[cx0 - 12, 42], [cx0 + 12, 42], [cx0 + 8, 76], [cx0, 86], [cx0 - 8, 76]], plum);
    // Razor prism edges along tails
    pc.line(cx0 - 32, 95, cx0 - 15, 112, prism.glint, 2);
    pc.line(cx0 + 32, 95, cx0 + 15, 112, prism.glint, 2);
    // Floating jagged obsidian shard pauldrons & orbiting crown spikes
    pc.shadedPoly([[cx0 - 36, 30], [cx0 - 16, 38], [cx0 - 24, 58]], prism);
    pc.shadedPoly([[cx0 + 36, 30], [cx0 + 16, 38], [cx0 + 24, 58]], prism);
    if (phase >= 2) {
      pc.shadedPoly([[cx0, 2], [cx0 + 7, 14], [cx0, 22], [cx0 - 7, 14]], rose);
    }
    // Fractured inverted-diamond obsidian glass mask (completely different head shape!)
    pc.shadedPoly([[cx0, 12], [cx0 + 14, 24], [cx0, 40], [cx0 - 14, 24]], obs);
    pc.line(cx0 - 10, 24, cx0, 14, '#ffffff', 1);
    pc.rect(cx0 - 7, 23, 5, 3, '#f43f5e');
    pc.rect(cx0 + 2, 23, 5, 3, '#f43f5e');
    // Twin jagged refraction daggers held wide
    pc.shadedPoly([[cx0 - 38, 66], [cx0 - 16, 56], [cx0 - 22, 68]], rose);
    pc.shadedPoly([[cx0 + 38, 66], [cx0 + 16, 56], [cx0 + 22, 68]], rose);
    pc.applyPixelBevel(0.18);
    pc.autoOutline('#080b12');
  });

  const sep = phase >= 3 ? 28 : 24;
  // Phase 2+: Desynced translucent mirror reflection echoes lagging behind each twin!
  if (phase >= 2) {
    g.save();
    g.globalAlpha = 0.28;
    const echoOff = Math.sin(t * 4.8) * 14;
    blitSprite(g, vesperaSpr, cx - sep * f - echoOff, cy + hoverA - 4, 0.58, f < 0, 0.5, 0.96);
    blitSprite(g, nyxSpr, cx + sep * f + echoOff, cy + hoverB - 4, 0.58, f > 0, 0.5, 0.96);
    g.restore();
  }

  blitSprite(g, vesperaSpr, cx - sep * f, cy + hoverA, 0.6, f < 0, 0.5, 0.96);
  blitSprite(g, nyxSpr, cx + sep * f, cy + hoverB, 0.6, f > 0, 0.5, 0.96);

  // Orbiting Center Refraction Prism Crystal
  const prismSpr = getCachedSprite(`req_twin_prism_v2_${phase}`, 28, 38, (pc) => {
    const p = makeRamp(phase >= 3 ? '#f43f5e' : '#e879f9');
    pc.shadedPoly([[14, 2], [25, 19], [14, 36], [3, 19]], p);
    pc.vline(14, 5, 28, '#ffffff');
    pc.autoOutline('#080b12');
  });
  blitSprite(g, prismSpr, cx, cy - 54 + Math.sin(t * 5) * 5, 0.6, false, 0.5, 0.5);

  // Attack-specific cross-refraction mirror slash overlay
  if (wind > 0) {
    g.save();
    g.strokeStyle = 'rgba(232, 121, 249, 0.85)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(cx - 52, cy - 72);
    g.lineTo(cx + 52, cy - 22);
    g.moveTo(cx + 52, cy - 72);
    g.lineTo(cx - 52, cy - 22);
    g.stroke();
    g.restore();
  }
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
  const pulse = 1 + Math.sin(t * (phase >= 3 ? 8.5 : phase === 2 ? 5.2 : 3.6)) * (phase >= 3 ? 0.065 : 0.045);
  const hover = -12 + Math.sin(t * 2.4) * 5;
  const centerY = cy - 58 + hover;
  const wind = e.wind || 0;
  const isPreview = !!e._isPreview;

  // 1. Phase-specific environmental & architectural attachments behind the Heart
  g.save();
  if (phase === 1) {
    // PHASE 1 — BOUND MASS: 4 taut bronze mooring chains anchoring the cathedral cage into the sanctuary walls
    if (!isPreview) {
      g.strokeStyle = 'rgba(212, 168, 79, 0.65)';
      g.lineWidth = 3;
      g.setLineDash([7, 4]);
      for (const [dx, dy] of [[-142, -96], [142, -96], [-132, 34], [132, 34]]) {
        g.beginPath();
        g.moveTo(cx + (dx < 0 ? -34 : 34), centerY + (dy < 0 ? -24 : 20));
        g.lineTo(cx + dx, centerY + dy);
        g.stroke();
      }
      g.setLineDash([]);
    }
    // Slow bronze astrolabe seal ring
    g.translate(cx, centerY);
    g.strokeStyle = 'rgba(251, 191, 36, 0.68)';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, 0, 56, 20, t * 0.45, 0, Math.PI * 2);
    g.stroke();
  } else if (phase === 2) {
    // PHASE 2 — DROWNED MASS: Weeping brine waterfalls & swaying abyssal tendrils pouring down from the ruptured organ
    for (let s = -2; s <= 2; s++) {
      const sx = cx + s * 16 + Math.sin(t * 3 + s) * 3;
      const sy = centerY + 34;
      const sg = g.createLinearGradient(sx, sy, sx, cy + 6);
      sg.addColorStop(0, 'rgba(56, 189, 248, 0.72)');
      sg.addColorStop(1, 'rgba(14, 116, 144, 0.08)');
      g.fillStyle = sg;
      g.fillRect(Math.round(sx - 3), Math.round(sy), 6, Math.max(12, Math.round(cy + 4 - sy)));
    }
    g.translate(cx, centerY);
    g.strokeStyle = 'rgba(56, 189, 248, 0.74)';
    g.lineWidth = 2.6;
    g.beginPath();
    g.ellipse(0, 0, 62, 24, -t * 0.9, 0, Math.PI * 2);
    g.stroke();
  } else {
    // PHASE 3 — BLAZING SINGULARITY: Concentric crimson-gold gravitational rings & radiant sunburst aura
    const rg = g.createRadialGradient(cx, centerY, 8, cx, centerY, 76);
    rg.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
    rg.addColorStop(0.45, 'rgba(244, 63, 94, 0.28)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(cx, centerY, 76, 0, Math.PI * 2);
    g.fill();

    g.translate(cx, centerY);
    g.strokeStyle = 'rgba(244, 63, 94, 0.88)';
    g.lineWidth = 3.2;
    g.beginPath();
    g.ellipse(0, 0, 64, 22, t * 1.15, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(0, 0, 64, 22, -t * 1.35 + 1.05, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();

  // 2. Monumental 176 x 168 Heart Sprite with 3 RADICALLY DIFFERENT PHASE SILHOUETTES
  const bodySpr = getCachedSprite(`req_heart_v2_p${phase}`, 176, 168, (pc) => {
    const cx0 = 88;
    const stone = makeRamp('#263847');
    const bronze = makeRamp('#c9953b');
    const salt = makeRamp('#cbd5e1');

    if (phase === 1) {
      // === PHASE 1: BOUND MASS (Chained Amber Core sealed inside a Gothic Bronze/Stone Cathedral Ribcage) ===
      const amber = makeRamp('#f59e0b');
      const warm = makeRamp('#fef3c7');
      // Heavy gothic cathedral reliquary frame (tall pointed crown & iron bell-cage base)
      pc.shadedPoly([[cx0, 8], [cx0 + 36, 40], [cx0 + 42, 114], [cx0, 148], [cx0 - 42, 114], [cx0 - 36, 40]], stone);
      pc.shadedPoly([[cx0, 16], [cx0 + 28, 44], [cx0 + 32, 108], [cx0, 136], [cx0 - 32, 108], [cx0 - 28, 44]], makeRamp('#0b1520'));
      // Pulsing bound amber heart suspended inside the vault ribs
      pc.shadedPoly([[cx0, 34], [cx0 + 22, 62], [cx0 + 16, 102], [cx0, 120], [cx0 - 16, 102], [cx0 - 22, 62]], amber);
      pc.shadedPoly([[cx0, 46], [cx0 + 11, 66], [cx0, 100], [cx0 - 11, 66]], warm);
      // Heavy riveted bronze cathedral cage bars & locking bands across the heart
      for (const ry of [48, 72, 96]) {
        pc.shadedRect(cx0 - 38, ry, 76, 6, bronze);
      }
      pc.shadedRect(cx0 - 5, 22, 10, 114, bronze);
      // Side buttress spires & mooring shackles
      pc.shadedPoly([[cx0 - 42, 54], [cx0 - 60, 42], [cx0 - 54, 96], [cx0 - 40, 104]], stone);
      pc.shadedPoly([[cx0 + 42, 54], [cx0 + 60, 42], [cx0 + 54, 96], [cx0 + 40, 104]], stone);
      pc.shadedRect(cx0 - 60, 56, 16, 6, bronze);
      pc.shadedRect(cx0 + 44, 56, 16, 6, bronze);
      // Slit amber seal-eye peering behind bars
      pc.shadedEllipse(cx0, 74, 5, 11, makeRamp('#090412'));
      pc.vline(cx0, 67, 14, '#fef08a');
    } else if (phase === 2) {
      // === PHASE 2: DROWNED MASS (Shattered ribs burst outward, swollen weeping abyssal organ & tide tendrils) ===
      const brine = makeRamp('#0ea5e9');
      const glow = makeRamp('#7dd3fc');
      const flesh = makeRamp('#164e63');
      // Splayed shattered bone-and-stone cathedral ribs burst wide apart!
      for (let i = 0; i < 4; i++) {
        const ry = 32 + i * 20;
        const spread = 66 - i * 4;
        pc.shadedPoly([[cx0 - 22, ry + 6], [cx0 - spread, ry - 12], [cx0 - spread + 10, ry + 8]], salt);
        pc.shadedPoly([[cx0 + 22, ry + 6], [cx0 + spread, ry - 12], [cx0 + spread - 10, ry + 8]], salt);
      }
      // Hanging organic abyssal tide-tendrils & ruptured bronze shards below
      pc.shadedPoly([[cx0 - 28, 104], [cx0 - 38, 152], [cx0 - 18, 116]], flesh);
      pc.shadedPoly([[cx0 + 28, 104], [cx0 + 38, 152], [cx0 + 18, 116]], flesh);
      pc.shadedPoly([[cx0 - 12, 110], [cx0 - 16, 160], [cx0 - 2, 118]], brine);
      pc.shadedPoly([[cx0 + 12, 110], [cx0 + 16, 160], [cx0 + 2, 118]], brine);
      pc.shadedPoly([[cx0 - 5, 112], [cx0, 164], [cx0 + 5, 112]], glow);
      // Swollen organic leviathan heart-organ bursting past broken ribs
      pc.shadedEllipse(cx0, 76, 36, 42, flesh);
      pc.shadedEllipse(cx0 - 10, 70, 20, 26, brine);
      pc.shadedEllipse(cx0 + 12, 74, 18, 24, brine);
      pc.shadedEllipse(cx0, 76, 16, 20, glow);
      // Glowing arterial salt-brine veins
      pc.line(cx0 - 26, 56, cx0 - 6, 74, '#e0f2fe', 2);
      pc.line(cx0 + 26, 56, cx0 + 6, 74, '#e0f2fe', 2);
      pc.line(cx0 - 20, 96, cx0, 80, '#e0f2fe', 2);
      pc.line(cx0 + 20, 96, cx0, 80, '#e0f2fe', 2);
      // Wide weeping abyssal eye
      pc.shadedEllipse(cx0, 74, 11, 14, makeRamp('#061220'));
      pc.shadedEllipse(cx0, 74, 5, 9, glow);
      pc.circle(cx0, 74, 3, '#ffffff');
    } else {
      // === PHASE 3: BLAZING SINGULARITY (Shattered floating cathedral crown around a radiant crimson-gold Eye) ===
      const crimson = makeRamp('#f43f5e');
      const gold = makeRamp('#fbbf24');
      const white = makeRamp('#fff7ed');
      // Jagged levitating cathedral rubble halo framing the Singularity
      pc.shadedPoly([[cx0, 4], [cx0 + 14, 24], [cx0 - 14, 24]], bronze);
      pc.shadedPoly([[cx0 - 66, 46], [cx0 - 44, 36], [cx0 - 48, 66]], stone);
      pc.shadedPoly([[cx0 + 66, 46], [cx0 + 44, 36], [cx0 + 48, 66]], stone);
      pc.shadedPoly([[cx0 - 58, 114], [cx0 - 34, 102], [cx0 - 40, 134]], bronze);
      pc.shadedPoly([[cx0 + 58, 114], [cx0 + 34, 102], [cx0 + 40, 134]], bronze);
      pc.shadedPoly([[cx0, 162], [cx0 + 14, 132], [cx0 - 14, 132]], crimson);
      // Starburst singularity corona spikes
      pc.shadedPoly([[cx0, 22], [cx0 + 18, 56], [cx0 + 52, 74], [cx0 + 18, 92], [cx0, 128], [cx0 - 18, 92], [cx0 - 52, 74], [cx0 - 18, 56]], crimson);
      pc.shadedPoly([[cx0, 34], [cx0 + 14, 60], [cx0 + 38, 74], [cx0 + 14, 88], [cx0, 114], [cx0 - 14, 88], [cx0 - 38, 74], [cx0 - 14, 60]], gold);
      pc.shadedEllipse(cx0, 74, 22, 22, white);
      // Piercing vertical abyssal singularity pupil
      pc.shadedEllipse(cx0, 74, 7, 18, makeRamp('#090412'));
      pc.vline(cx0, 60, 28, '#ffffff');
    }

    pc.applyPixelBevel(0.22);
    pc.autoOutline('#080b12');
  });
  blitSprite(g, bodySpr, cx, cy + hover, 0.64 * pulse, f < 0, 0.5, 0.92);

  // 3. Phase 3 ONLY: 3 Distinct Orbiting Architectural Shards (Crown Monolith, Mirror Prism, Bronze Sluice Wheel)
  if (phase >= 3) {
    g.save();
    for (let i = 0; i < 3; i++) {
      const a = t * 1.45 + (i * Math.PI * 2) / 3;
      const ox = Math.round(cx + Math.cos(a) * 62);
      const oy = Math.round(centerY + Math.sin(a) * 28);
      // Pulsing energy tether from shard to Singularity center
      g.strokeStyle = i === 0 ? 'rgba(251, 191, 36, 0.55)' : i === 1 ? 'rgba(232, 121, 249, 0.55)' : 'rgba(56, 189, 248, 0.55)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(cx, centerY);
      g.lineTo(ox, oy);
      g.stroke();

      if (i === 0) {
        // Shard 1: Carved Basalt Crown Monolith
        g.fillStyle = '#1e293b';
        g.fillRect(ox - 6, oy - 10, 12, 20);
        g.strokeStyle = '#fbbf24';
        g.lineWidth = 1.6;
        g.strokeRect(ox - 6, oy - 10, 12, 20);
        g.fillStyle = '#fef08a';
        g.fillRect(ox - 2, oy - 6, 4, 12);
      } else if (i === 1) {
        // Shard 2: Fractured Silver Mirror Prism
        g.fillStyle = '#e879f9';
        g.beginPath();
        g.moveTo(ox, oy - 11);
        g.lineTo(ox + 8, oy);
        g.lineTo(ox, oy + 11);
        g.lineTo(ox - 8, oy);
        g.closePath();
        g.fill();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 1.2;
        g.stroke();
      } else {
        // Shard 3: Spoked Bronze Sluice Wheel
        g.strokeStyle = '#d4a84f';
        g.lineWidth = 2.4;
        g.beginPath();
        g.arc(ox, oy, 8, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = '#38bdf8';
        g.beginPath();
        g.arc(ox, oy, 3.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  }

  // 4. Attack-specific surge telegraph overlay
  if (wind > 0) {
    g.save();
    const r = 54 + Math.sin(t * 22) * 8;
    g.strokeStyle = phase >= 3 ? 'rgba(244, 63, 94, 0.85)' : phase === 2 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(251, 191, 36, 0.85)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, centerY, r, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
}

export function drawReliquaryBossArt(g: CanvasRenderingContext2D, e: any, t: number) {
  const cx = Math.round(e.x);
  const cy = Math.round(e.y);
  const f = (e.vx || 0) < -2 ? -1 : 1;
  const rid = String(e.reliquaryBossId || e.spr || e.bossId || e.pinnacleBossId || 'reliquary_warden');
  const hpPct = e.max > 0 ? e.hp / e.max : 1;
  const phase = e.phase || (hpPct < 0.34 ? 3 : hpPct < 0.67 ? 2 : 1);

  g.save();
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.beginPath();
  g.ellipse(cx, cy, 48, 8.5, 0, 0, Math.PI * 2);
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
  const scale = Math.min(w / 152, h / 138);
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
      _isPreview: true,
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
