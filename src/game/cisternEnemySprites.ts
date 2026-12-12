/* eslint-disable @typescript-eslint/no-explicit-any */
/* ============================================================================
   THE CISTERN RELIQUARY — DEDICATED RAID-ONLY ENEMY ART & TELEGRAPH RENDERER
   Every enemy inside S.cisternRaid uses a unique multi-layer procedural sprite
   (body, wet/glass/salt sheen, Cistern glyph/state aura, and bespoke attack
   telegraph) — NEVER campaign sprites.
   ============================================================================ */
import { makeRamp, getCachedSprite, blitSprite } from './pixelSpriteEngine';
import { normalizeCisternEnemyKind, type CisternEnemyKind } from './raidAndTriumphs';

/* ============================================================================
   1. BRINE CANTOR — Robed, drowned bronze mask, forked staff of channels
   Mid-range chanter whose ritual raises a glowing lane of pressurized brine.
   ============================================================================ */
function drawBrineCantor(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number) {
  const frame = Math.floor(t * 6 + (e.seed || cx * 0.05)) % 3;
  const chanting = (e.cisternCastT || 0) > 0 || (e.wind || 0) > 0;
  const hover = Math.sin(t * 3.2 + cx * 0.03) * 1.8;

  // Layer 1: Chanting Rune Halo & Rising Brine-Lane Floor Telegraph
  if (chanting) {
    const prog = e.cisternCastMax ? Math.min(1, 1 - (e.cisternCastT || 0) / Math.max(0.1, e.cisternCastMax)) : 0.6;
    g.save();
    // Spinning cyan choir-glyph behind the Cantor's cowl
    g.translate(cx, cy - 34 + hover);
    g.strokeStyle = `rgba(56, 189, 248, ${(0.45 + prog * 0.5).toFixed(3)})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(0, 0, 18 + prog * 5, 0, Math.PI * 2);
    g.stroke();
    g.rotate(t * 2.2);
    g.strokeStyle = 'rgba(186, 230, 253, 0.72)';
    g.lineWidth = 1.1;
    g.strokeRect(-11, -11, 22, 22);
    g.restore();

    // Rising Brine Lane telegraph on the chamber floor
    if (typeof e.cisternLaneX === 'number' && typeof e.cisternLaneW === 'number') {
      const lx = Math.round(e.cisternLaneX - e.cisternLaneW * 0.5);
      const lw = Math.round(e.cisternLaneW);
      const ly = Math.round(e.cisternLaneY ?? cy);
      const riseH = Math.round(6 + prog * 28);
      g.save();
      const lg = g.createLinearGradient(0, ly - riseH, 0, ly);
      lg.addColorStop(0, `rgba(125, 211, 252, ${(0.22 + prog * 0.52).toFixed(3)})`);
      lg.addColorStop(1, `rgba(14, 116, 144, ${(0.55 + prog * 0.35).toFixed(3)})`);
      g.fillStyle = lg;
      g.fillRect(lx, ly - riseH, lw, riseH);
      g.fillStyle = prog > 0.78 ? '#e0f2fe' : '#38bdf8';
      g.fillRect(lx, ly - riseH, lw, 2);
      // Bubbling foam crests along the rising brine lane
      g.fillStyle = 'rgba(224, 242, 254, 0.85)';
      for (let bx = lx + 8; bx < lx + lw - 6; bx += 16) {
        const by = ly - riseH + Math.sin(t * 14 + bx * 0.2) * 2;
        g.fillRect(bx, Math.round(by - 2), 4, 2);
      }
      g.restore();
    }
  }

  // Layer 2: High-Detail Pixel Body (Soaked Vestment Mantle, Drowned Bronze Mask, Channel Staff)
  const spr = getCachedSprite(`cist_cantor_v2_${frame}_${chanting ? 1 : 0}`, 76, 86, (pc) => {
    const c = 36;
    const bob = frame === 1 ? -1 : 0;
    const sway = frame === 0 ? -2 : frame === 2 ? 2 : 0;
    const robe = makeRamp('#133042');
    const trim = makeRamp('#225c6b');
    const bronze = makeRamp('#b38742');
    const brine = makeRamp('#38bdf8');
    const foam = makeRamp('#bae6fd');

    // Heavy waterlogged sweeping choir mantle with ragged dripping hem
    pc.shadedPoly(
      [
        [c - 12, 26 + bob],
        [c + 12, 26 + bob],
        [c + 19 + sway, 76],
        [c + 11, 71],
        [c + 5, 79],
        [c - 2, 72],
        [c - 9, 78],
        [c - 18 + sway, 75]
      ],
      robe
    );
    // Layered damp stole + bronze reliquary clasps down front
    pc.shadedPoly([[c - 6, 28 + bob], [c + 6, 28 + bob], [c + 8, 68], [c - 8, 68]], trim);
    pc.shadedRect(c - 3, 32 + bob, 6, 26, bronze);
    pc.vline(c, 34 + bob, 22, brine.light);
    // Wide draped cathedral shoulder cowl
    pc.shadedPoly([[c - 17, 29 + bob], [c - 10, 21 + bob], [c + 10, 21 + bob], [c + 17, 29 + bob], [c + 12, 36 + bob], [c - 12, 36 + bob]], robe);

    // Tall Sculpted Drowned Bronze Mask (tear-slotted funerary face + tide crest)
    pc.shadedPoly([[c, 4 + bob], [c + 8, 12 + bob], [c + 7, 26 + bob], [c, 30 + bob], [c - 7, 26 + bob], [c - 8, 12 + bob]], bronze);
    // Crown tide-fins
    pc.shadedPoly([[c - 12, 10 + bob], [c - 5, 14 + bob], [c - 8, 20 + bob]], brine);
    pc.shadedPoly([[c + 12, 10 + bob], [c + 5, 14 + bob], [c + 8, 20 + bob]], brine);
    // Deep weeping eye slits glowing seafoam
    pc.rect(c - 5, 16 + bob, 4, 3, '#051018');
    pc.rect(c + 1, 16 + bob, 4, 3, '#051018');
    pc.px(c - 3, 17 + bob, chanting ? '#ffffff' : brine.glint);
    pc.px(c + 3, 17 + bob, chanting ? '#ffffff' : brine.glint);
    pc.vline(c - 3, 19 + bob, 6, foam.light);
    pc.vline(c + 3, 19 + bob, 6, foam.light);

    // Forked Staff of Channels (aqueduct tuning-fork top holding suspended brine orb)
    const staffLift = chanting ? -6 : 0;
    pc.line(c + 18, 18 + bob + staffLift, c + 16, 78, bronze.dark, 3);
    pc.line(c + 18, 18 + bob + staffLift, c + 17, 76, bronze.light, 1);
    // Aqueduct twin prongs
    pc.shadedPoly([[c + 12, 20 + bob + staffLift], [c + 10, 6 + bob + staffLift], [c + 14, 10 + bob + staffLift], [c + 16, 18 + bob + staffLift]], bronze);
    pc.shadedPoly([[c + 24, 20 + bob + staffLift], [c + 26, 6 + bob + staffLift], [c + 22, 10 + bob + staffLift], [c + 20, 18 + bob + staffLift]], bronze);
    // Suspended glowing brine sphere between prongs
    pc.shadedEllipse(c + 18, 12 + bob + staffLift, chanting ? 6 : 4, chanting ? 6 : 4, brine);
    pc.circle(c + 18, 11 + bob + staffLift, 2, '#ffffff');
    // Pouring water channel ribbon from staff orb
    pc.line(c + 18, 18 + bob + staffLift, c + 21, 34 + bob, foam.light, 1);

    pc.applyPixelBevel(0.2);
    pc.autoOutline('#050b12');
  });
  blitSprite(g, spr, cx, cy + hover, 0.56, f < 0, 0.48, 0.96);

  // Layer 3: Wet Sheen & Dripping Brine Droplets
  g.save();
  g.fillStyle = 'rgba(125, 211, 252, 0.65)';
  for (let d = 0; d < 3; d++) {
    const dropPhase = (t * 1.8 + d * 0.37 + cx * 0.01) % 1;
    const dx = cx + (d - 1) * 7 * f;
    const dy = cy - 16 + dropPhase * 16;
    g.fillRect(Math.round(dx), Math.round(dy), 1.5, 3);
  }
  g.restore();
}

/* ============================================================================
   2. LOOKING-GLASS HUSK — Hollow mirrored humanoid, cracked reflective face
   Freezes rigidly when watched/aimed at; lunges violently when ignored.
   ============================================================================ */
function drawLookingGlassHusk(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number) {
  const frozenByGaze = Boolean(e.gazeFrozen);
  const lungeCharge = Math.max(0, Math.min(1, e.lungeCharge || e.gazeMeter || 0));
  const lunging = (e.cisternLungeT || 0) > 0;
  const frame = frozenByGaze ? 0 : Math.floor(t * 9 + cx * 0.04) % 3;

  // Layer 1: Gaze-Freeze Stasis Mirror Frame OR Unwatched Crimson Lunge Flare
  if (frozenByGaze) {
    g.save();
    g.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    g.lineWidth = 1.6;
    g.strokeRect(cx - 15, cy - 42, 30, 42);
    g.strokeStyle = 'rgba(125, 211, 252, 0.55)';
    g.beginPath();
    g.moveTo(cx - 12, cy - 38);
    g.lineTo(cx + 8, cy - 14);
    g.moveTo(cx - 4, cy - 40);
    g.lineTo(cx + 12, cy - 22);
    g.stroke();
    g.restore();
  } else if (lungeCharge > 0.15 || lunging) {
    // Crimson-silver mirror-slash telegraph arc when winding a lunge!
    g.save();
    const alpha = lunging ? 0.92 : 0.35 + lungeCharge * 0.55;
    g.strokeStyle = `rgba(244, 63, 94, ${alpha.toFixed(3)})`;
    g.lineWidth = lunging ? 2.6 : 1.8;
    g.beginPath();
    g.arc(cx, cy - 22, 18 + lungeCharge * 12, f > 0 ? -0.9 : Math.PI - 0.9, f > 0 ? 0.9 : Math.PI + 0.9);
    g.stroke();
    // Fracture sightline darting forward
    g.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.7).toFixed(3)})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(cx, cy - 24);
    g.lineTo(cx + f * (26 + lungeCharge * 42), cy - 24);
    g.stroke();
    g.restore();
  }

  // Layer 2: High-Detail Pixel Body (Hollow Mirror Frame Torso, Cracked Porcelain-Silver Face, Glass Scythes)
  const poseKey = frozenByGaze ? 'frozen' : lunging ? 'lunge' : `w${frame}`;
  const spr = getCachedSprite(`cist_husk_v2_${poseKey}_${e.isAnchorHusk ? 1 : 0}`, 80, 86, (pc) => {
    const c = 40;
    const step = frozenByGaze ? 0 : frame === 0 ? -3 : frame === 2 ? 3 : 0;
    const lean = lunging ? 6 : frozenByGaze ? 0 : 2;
    const glass = makeRamp(e.isAnchorHusk ? '#fde68a' : '#dbeafe');
    const silver = makeRamp('#94a3b8');
    const voidCore = makeRamp('#0f172a');
    const crimson = makeRamp(frozenByGaze ? '#7dd3fc' : '#f43f5e');

    // Long gaunt articulated mirror-frame legs
    pc.shadedPoly([[c - 7, 46], [c - 2, 46], [c - 5 + step, 78], [c - 10 + step, 78]], silver);
    pc.shadedPoly([[c + 2, 46], [c + 7, 46], [c + 10 - step, 78], [c + 5 - step, 78]], silver);
    // Hollow chest frame — outer beveled mirror ribs with dark void hollow interior!
    pc.shadedPoly(
      [
        [c - 12 + lean, 22],
        [c + 12 + lean, 22],
        [c + 9 + lean, 48],
        [c - 9 + lean, 48]
      ],
      glass
    );
    pc.shadedPoly(
      [
        [c - 6 + lean, 27],
        [c + 6 + lean, 27],
        [c + 4 + lean, 43],
        [c - 4 + lean, 43]
      ],
      voidCore
    );
    // Internal floating glass shard heart suspended in the hollow ribcage
    pc.shadedPoly([[c + lean, 30], [c + 3 + lean, 35], [c + lean, 40], [c - 3 + lean, 35]], crimson);
    // Diagonal specular mirror sheen across chest ribs
    pc.line(c - 10 + lean, 24, c + 8 + lean, 44, '#ffffff', 1);

    // Tall Oval Looking-Glass Faceplate split by a jagged dark mirror crack!
    pc.shadedEllipse(c + lean, 13, 8, 11, glass);
    pc.line(c - 5 + lean, 4, c + 2 + lean, 14, '#050b12', 2);
    pc.line(c + 2 + lean, 14, c - 2 + lean, 23, '#050b12', 2);
    pc.line(c + 2 + lean, 14, c + 7 + lean, 11, '#050b12', 1);
    // Glinting eye-slit bleeding through the fracture
    pc.rect(c - 4 + lean, 12, 8, 2, frozenByGaze ? '#38bdf8' : crimson.glint);
    pc.px(c + 1 + lean, 12, '#ffffff');

    // Twin jagged Looking-Glass Scythe Forearms (raised rigid when frozen, slashing forward when lunging)
    if (frozenByGaze) {
      pc.shadedPoly([[c - 12, 26], [c - 22, 10], [c - 15, 22], [c - 10, 32]], glass);
      pc.shadedPoly([[c + 12, 26], [c + 22, 10], [c + 15, 22], [c + 10, 32]], glass);
    } else {
      pc.shadedPoly([[c + 10 + lean, 26], [c + 32 + lean, 18], [c + 25 + lean, 32], [c + 11 + lean, 33]], glass);
      pc.line(c + 14 + lean, 25, c + 31 + lean, 19, '#ffffff', 1);
      pc.shadedPoly([[c - 11 + lean, 28], [c - 26 + lean, 38], [c - 16 + lean, 40], [c - 9 + lean, 33]], silver);
    }

    pc.applyPixelBevel(0.18);
    pc.autoOutline('#050b12');
  });
  blitSprite(g, spr, cx, cy, 0.56, f < 0, 0.5, 0.96);

  // Layer 3: Live Specular Mirror Glint Sweep
  const sheen = (t * 2.2 + cx * 0.02) % 2.4;
  if (sheen < 0.45) {
    const p = sheen / 0.45;
    g.save();
    g.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(cx - 8 + p * 14, cy - 38);
    g.lineTo(cx - 12 + p * 14, cy - 12);
    g.stroke();
    g.restore();
  }
}

/* ============================================================================
   3. ANCHOR DREDGER — Heavy oxidized bronze diving suit + chain & iron anchor
   Grounded juggernaut: slams brine shockwaves & hooks players toward pits.
   ============================================================================ */
function drawAnchorDredger(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number) {
  const frame = Math.floor(t * 4.5 + cx * 0.03) % 3;
  const slamming = e.cisternAct === 'anchor_slam' && (e.wind || 0) > 0;
  const hooking = e.cisternAct === 'chain_pull' && (e.wind || 0) > 0;
  const chainActive = (e.cisternChainT || 0) > 0;

  // Layer 1: Bespoke Anchor Slam Ring OR Taut Hooked Chain Pull Overlay
  if (slamming) {
    const p = 1 - Math.min(1, (e.wind || 0) / 0.85);
    g.save();
    g.strokeStyle = `rgba(251, 191, 36, ${(0.45 + p * 0.5).toFixed(3)})`;
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(cx + f * 22, cy - 2, 20 + p * 44, 7 + p * 7, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = `rgba(14, 116, 144, ${(0.18 + p * 0.25).toFixed(3)})`;
    g.fill();
    g.restore();
  }
  if (hooking || chainActive) {
    const tx = e.cisternHookX ?? cx + f * 150;
    const ty = e.cisternHookY ?? cy - 16;
    g.save();
    g.strokeStyle = hooking ? 'rgba(251, 191, 36, 0.72)' : '#d97706';
    g.lineWidth = hooking ? 1.8 : 3;
    if (hooking) g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(cx + f * 12, cy - 24);
    g.lineTo(tx, ty);
    g.stroke();
    g.setLineDash([]);
    // Iron hook fluke head at tip
    g.fillStyle = '#fde68a';
    g.beginPath();
    g.arc(tx, ty, hooking ? 3.5 : 5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // Layer 2: High-Detail Heavy Oxidized Bronze Diving Suit + Caged Lamp Helm + Fluke Anchor
  const pose = slamming ? 'slam' : hooking ? 'hook' : `w${frame}`;
  const spr = getCachedSprite(`cist_dredger_v2_${pose}`, 98, 96, (pc) => {
    const c = 46;
    const step = pose.startsWith('w') ? (frame === 0 ? -3 : frame === 2 ? 3 : 0) : 0;
    const bob = frame === 1 ? -1 : 0;
    const bronze = makeRamp('#8f6434');
    const verd = makeRamp('#2f6b60');
    const iron = makeRamp('#445466');
    const lamp = makeRamp(slamming || hooking ? '#fef08a' : '#f59e0b');

    // Heavy weighted lead diving boots & riveted leg cylinders
    pc.shadedRect(c - 15 + step, 60, 12, 22, bronze);
    pc.shadedRect(c + 3 - step, 60, 12, 22, bronze);
    pc.shadedRect(c - 18 + step, 78, 16, 10, iron);
    pc.shadedRect(c + 2 - step, 78, 16, 10, iron);

    // Massive barrel-chested oxidized bronze cuirass + verdigris patina plates
    pc.shadedEllipse(c, 46 + bob, 22, 20, bronze);
    pc.shadedRect(c - 16, 36 + bob, 32, 18, verd);
    // Chest ballast gauge & cross-bolted straps
    pc.shadedEllipse(c, 45 + bob, 7, 7, iron);
    pc.circle(c, 45 + bob, 4, lamp.light);
    pc.line(c - 16, 34 + bob, c + 16, 56 + bob, bronze.dark, 3);
    // Twin shoulder air-tanks & copper intake pipes
    pc.shadedRect(c - 24, 24 + bob, 8, 22, iron);
    pc.shadedRect(c + 16, 24 + bob, 8, 22, iron);
    pc.shadedEllipse(c - 20, 32 + bob, 8, 7, bronze);
    pc.shadedEllipse(c + 20, 32 + bob, 8, 7, bronze);

    // Classic Bolted Copper Diving-Bell Helmet with glowing amber caged viewport
    pc.shadedEllipse(c, 20 + bob, 13, 13, bronze);
    pc.shadedRect(c - 15, 29 + bob, 30, 5, iron); // heavy collar flange
    pc.shadedEllipse(c + 2, 20 + bob, 8, 7, lamp);
    pc.circle(c + 3, 19 + bob, 3, '#ffffff');
    // Cage crossbars over viewport
    pc.vline(c + 2, 13 + bob, 14, bronze.dark);
    pc.hline(c - 6, 20 + bob, 16, bronze.dark);

    // Colossal Iron Fluke Anchor & Wrapped Chain (hoisted overhead during slam!)
    const ay = slamming ? 8 : 26 + bob;
    const ax = slamming ? c + 18 : c + 28;
    // Chain links from torso to anchor ring
    for (let k = 0; k < 4; k++) {
      pc.shadedRect(c + 14 + k * 4, 42 - k * (slamming ? 7 : 3), 4, 3, iron);
    }
    pc.circle(ax, ay, 4, bronze.light); // anchor eye ring
    pc.shadedRect(ax - 8, ay + 4, 16, 4, iron); // cross stock
    pc.shadedRect(ax - 2, ay + 4, 5, 42, iron); // heavy shank
    // Curved double iron flukes at base of anchor
    pc.shadedPoly(
      [
        [ax - 15, ay + 34],
        [ax - 12, ay + 46],
        [ax, ay + 52],
        [ax + 12, ay + 46],
        [ax + 15, ay + 34],
        [ax + 9, ay + 41],
        [ax, ay + 45],
        [ax - 9, ay + 41]
      ],
      iron
    );
    pc.px(ax - 14, ay + 35, '#e2e8f0');
    pc.px(ax + 14, ay + 35, '#e2e8f0');

    pc.applyPixelBevel(0.22);
    pc.autoOutline('#050b12');
  });
  blitSprite(g, spr, cx, cy, 0.56, f < 0, 0.47, 0.96);

  // Layer 3: Pressurized Steam & Wet Brine Venting from Suit Collar
  g.save();
  const puff = (t * 1.4 + cx * 0.02) % 1;
  g.fillStyle = `rgba(186, 230, 253, ${(0.4 * (1 - puff)).toFixed(3)})`;
  g.beginPath();
  g.arc(cx - f * 10, cy - 36 - puff * 14, 2.5 + puff * 4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/* ============================================================================
   4. ECHO BELL-DRONE — Floating etched glass bell / oculus
   Aerial tether support: projects harmonic shield/heal beam to boss/elites.
   ============================================================================ */
function drawEchoBellDrone(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number) {
  const hover = Math.sin(t * 4.2 + cx * 0.05) * 4.5;
  const chime = (e.wind || 0) > 0 || (e.cisternChimeT || 0) > 0;
  const swing = Math.sin(t * (chime ? 16 : 5.2)) * (chime ? 0.2 : 0.08);
  const frame = Math.floor(t * 7) % 2;

  // Layer 1: Live Harmonic Tether Beam to Boss / Elite Target
  if (e.tetherTarget && !e.tetherTarget.dead) {
    const tx = e.tetherTarget.x;
    const ty = e.tetherTarget.y - (e.tetherTarget.h || 40) * 0.55;
    g.save();
    g.strokeStyle = 'rgba(192, 132, 252, 0.36)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(cx, cy - 18 + hover);
    g.lineTo(tx, ty);
    g.stroke();
    g.strokeStyle = '#e0f2fe';
    g.lineWidth = 1.6;
    g.setLineDash([7, 5]);
    g.lineDashOffset = -t * 48;
    g.beginPath();
    g.moveTo(cx, cy - 18 + hover);
    g.lineTo(tx, ty);
    g.stroke();
    g.setLineDash([]);
    // Pulsing energy bead traveling along tether toward boss
    const beadP = (t * 1.35) % 1;
    g.fillStyle = '#f0abfc';
    g.beginPath();
    g.arc(cx + (tx - cx) * beadP, cy - 18 + hover + (ty - (cy - 18 + hover)) * beadP, 3.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // Layer 2: Resonant Acoustic Chime Rings Telegraph
  g.save();
  const ringR = 16 + ((t * 28) % 22);
  const ringA = Math.max(0, 1 - (ringR - 16) / 22) * (chime ? 0.78 : 0.34);
  g.strokeStyle = chime ? `rgba(232, 121, 249, ${ringA.toFixed(3)})` : `rgba(125, 211, 252, ${ringA.toFixed(3)})`;
  g.lineWidth = chime ? 2.1 : 1.2;
  g.beginPath();
  g.ellipse(cx, cy - 16 + hover, ringR, ringR * 0.45, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  // Layer 3: Floating Etched Glass Bell + Internal Glowing Oculus + Swinging Clapper
  const spr = getCachedSprite(`cist_belldrone_v2_${frame}_${chime ? 1 : 0}`, 76, 82, (pc) => {
    const c = 38;
    const glass = makeRamp('#7dd3fc');
    const rim = makeRamp('#d4a84f');
    const oculus = makeRamp(chime ? '#f0abfc' : '#c084fc');
    const dark = makeRamp('#132238');

    // Crown brass suspension ring & twin acoustic vane wings
    pc.shadedEllipse(c, 10, 6, 5, rim);
    pc.circle(c, 10, 2, '#050b12');
    pc.shadedPoly([[c - 12, 20], [c - 30, 14], [c - 24, 30], [c - 14, 30]], rim);
    pc.shadedPoly([[c + 12, 20], [c + 30, 14], [c + 24, 30], [c + 14, 30]], rim);

    // Flared translucent etched-glass cathedral bell dome
    pc.shadedPoly(
      [
        [c - 10, 14],
        [c + 10, 14],
        [c + 18, 36],
        [c + 25, 56],
        [c - 25, 56],
        [c - 18, 36]
      ],
      glass
    );
    // Inner dark glass cavity
    pc.shadedPoly([[c - 11, 24], [c + 11, 24], [c + 16, 52], [c - 16, 52]], dark);
    // Glowing Brass Etched Bands
    pc.shadedRect(c - 14, 22, 28, 3, rim);
    pc.shadedRect(c - 24, 52, 48, 5, rim);

    // Floating Staring Oculus Eye inside the glass bell!
    pc.shadedEllipse(c, 37, 10, 8, oculus);
    pc.shadedEllipse(c, 37, 4, 7, makeRamp('#090b14'));
    pc.sparkle(c - 2, 34, '#ffffff', '#e0f2fe');

    // Swinging Glowing Resonant Clapper hanging beneath bell rim
    const clX = c + (frame === 0 ? -3 : 3);
    pc.line(c, 46, clX, 65, rim.light, 2);
    pc.shadedEllipse(clX, 67, 6, 6, oculus);
    pc.circle(clX, 66, 2, '#ffffff');

    // Diagonal glass specular reflection highlight
    pc.line(c - 14, 28, c - 6, 48, '#ffffff', 1);

    pc.applyPixelBevel(0.18);
    pc.autoOutline('#050b12');
  });
  blitSprite(g, spr, cx, cy - 2 + hover, 0.56, false, 0.5, 0.88, swing);
}

/* ============================================================================
   5. SALT-VEINED SENTINEL (ELITE) — Tall carved gate-statue stepping off wall
   Architecture coming alive: patrols & holds plates with crystalline cleaves.
   ============================================================================ */
function drawSaltVeinedSentinel(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number) {
  const awakened = e.awakened !== false;
  const awakenP = awakened ? Math.min(1, e.awakenAnim ?? 1) : 0;
  const cleaving = (e.wind || 0) > 0;
  const frame = !awakened ? 0 : Math.floor(t * 4.2 + cx * 0.02) % 3;

  // Layer 1: Dormant Wall Niche Plinth behind Sentinel as it steps off the wall!
  if (awakenP < 0.98) {
    g.save();
    g.globalAlpha = 1 - awakenP * 0.7;
    g.fillStyle = '#09151d';
    g.fillRect(cx - 22, cy - 64, 44, 64);
    g.strokeStyle = '#334e5e';
    g.lineWidth = 2;
    g.strokeRect(cx - 22, cy - 64, 44, 64);
    g.restore();
  }

  // Layer 2: Crystalline Salt Cleave Telegraph Arc
  if (cleaving) {
    const p = 1 - Math.min(1, (e.wind || 0) / 0.85);
    g.save();
    g.strokeStyle = `rgba(224, 242, 254, ${(0.5 + p * 0.48).toFixed(3)})`;
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(cx + f * 8, cy - 28, 34 + p * 18, f > 0 ? -1.25 : Math.PI - 0.35, f > 0 ? 0.35 : Math.PI + 1.25);
    g.stroke();
    // Floor salt-fissure line warning ahead
    g.fillStyle = `rgba(186, 230, 253, ${(0.3 + p * 0.5).toFixed(3)})`;
    g.fillRect(f > 0 ? cx + 8 : cx - 88, cy - 5, 80, 5);
    g.restore();
  }

  // Layer 3: Towering Carved Limestone Statue + Glowing Salt-Crystal Veins + Halberd
  const stateKey = !awakened ? 'dormant' : cleaving ? 'cleave' : `w${frame}`;
  const spr = getCachedSprite(`cist_sentinel_v2_${stateKey}`, 96, 114, (pc) => {
    const c = 46;
    const step = awakened && !cleaving ? (frame === 0 ? -3 : frame === 2 ? 3 : 0) : 0;
    const stone = makeRamp('#4b5d6b');
    const darkStone = makeRamp('#263540');
    const salt = makeRamp(awakened ? '#e0f2fe' : '#94a3b8');
    const glow = makeRamp('#38bdf8');
    const bronze = makeRamp('#b38742');

    // Heavy fluted stone greaves & plinth boots
    pc.shadedRect(c - 13 + step, 70, 10, 34, stone);
    pc.shadedRect(c + 3 - step, 70, 10, 34, stone);
    pc.shadedRect(c - 15 + step, 96, 14, 10, darkStone);
    pc.shadedRect(c + 1 - step, 96, 14, 10, darkStone);

    // Tall monolithic sculpted stone torso & carved shoulder plinths
    pc.shadedPoly([[c - 18, 30], [c + 18, 30], [c + 14, 72], [c - 14, 72]], stone);
    pc.shadedPoly([[c - 26, 28], [c - 14, 24], [c - 14, 44], [c - 22, 42]], darkStone);
    pc.shadedPoly([[c + 26, 28], [c + 14, 24], [c + 14, 44], [c + 22, 42]], darkStone);
    // Glowing jagged Salt-Crystal Fissures erupting through chest & shoulders!
    pc.line(c - 14, 34, c - 2, 48, salt.glint, 2);
    pc.line(c - 2, 48, c + 12, 38, salt.glint, 2);
    pc.line(c - 2, 48, c - 6, 66, glow.light, 2);
    pc.shadedPoly([[c - 24, 22], [c - 20, 12], [c - 16, 26]], salt);
    pc.shadedPoly([[c + 24, 22], [c + 20, 12], [c + 16, 26]], salt);
    pc.shadedPoly([[c, 42], [c + 5, 50], [c, 58], [c - 5, 50]], awakened ? glow : salt);

    // Tall Angular Gate-Guardian Crowned Statue Head
    pc.shadedPoly([[c - 10, 10], [c + 10, 10], [c + 8, 30], [c - 8, 30]], stone);
    pc.shadedPoly([[c - 11, 12], [c - 14, 2], [c - 5, 10]], bronze);
    pc.shadedPoly([[c + 11, 12], [c + 14, 2], [c + 5, 10]], bronze);
    pc.shadedPoly([[c, 2], [c + 4, 11], [c - 4, 11]], salt);
    // Carved sunken eyes igniting bright ice-blue once awakened
    pc.rect(c - 6, 18, 4, 3, '#050b12');
    pc.rect(c + 2, 18, 4, 3, '#050b12');
    if (awakened) {
      pc.rect(c - 5, 19, 2, 1, '#ffffff');
      pc.rect(c + 3, 19, 2, 1, '#ffffff');
    }

    // Towering Carved Stone & Salt-Crystal Gate Halberd
    const hLift = cleaving ? -14 : 0;
    pc.line(c + 22, 8 + hLift, c + 20, 102, bronze.dark, 3);
    pc.shadedPoly(
      [
        [c + 22, 6 + hLift],
        [c + 38, 18 + hLift],
        [c + 34, 44 + hLift],
        [c + 22, 36 + hLift]
      ],
      stone
    );
    pc.line(c + 37, 18 + hLift, c + 33, 42 + hLift, salt.glint, 2);
    pc.shadedPoly([[c + 22, 4 + hLift], [c + 26, 0 + hLift], [c + 19, 12 + hLift]], salt);

    pc.applyPixelBevel(0.22);
    pc.autoOutline('#050b12');
  });
  blitSprite(g, spr, cx, cy, 0.58, f < 0, 0.48, 0.96);

  // Layer 4: Shimmering Salt Dust Mote Aura (Elite Presence)
  if (awakened) {
    g.save();
    g.fillStyle = 'rgba(224, 242, 254, 0.72)';
    for (let i = 0; i < 4; i++) {
      const a = t * 1.9 + i * 1.57;
      g.fillRect(Math.round(cx + Math.cos(a) * 18), Math.round(cy - 32 + Math.sin(a * 1.3) * 16), 2, 2);
    }
    g.restore();
  }
}

/* ============================================================================
   6. RIPTIDE LARVA (TRASH) — Low undulating eel-like brine worm
   Floor/basin threat that leaves surging brine trails forcing movement.
   ============================================================================ */
function drawRiptideLarva(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number, f: number) {
  const surge = (e.wind || 0) > 0;
  const phase = t * (surge ? 16 : 9.5) + (e.seed || cx * 0.08);

  // Layer 1: Bubbling Indigo-Teal Basin Surge Telegraph under Worm
  if (surge) {
    g.save();
    g.fillStyle = 'rgba(45, 212, 191, 0.34)';
    g.fillRect(cx - 24, cy - 5, 48, 5);
    g.strokeStyle = '#5eead4';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(cx, cy - 6);
    g.lineTo(cx + f * 38, cy - 6);
    g.stroke();
    g.restore();
  }

  // Layer 2: Multi-Segment Undulating Bioluminescent Brine Eel-Worm!
  g.save();
  const segCount = 6;
  for (let i = segCount - 1; i >= 0; i--) {
    const sx = cx - f * (i * 5.2 - 10);
    const wave = Math.sin(phase - i * 0.85) * (i === 0 ? 1.5 : 3.2);
    const sy = cy - 6 + wave;
    const rad = i === 0 ? 5.6 : Math.max(2.4, 5.2 - i * 0.52);

    // Outer dark abyssal carapace outline
    g.fillStyle = '#04121b';
    g.beginPath();
    g.ellipse(sx, sy, rad + 1.5, rad * 0.82 + 1.4, 0, 0, Math.PI * 2);
    g.fill();

    // Translucent deep teal-indigo body
    g.fillStyle = i % 2 === 0 ? '#0c4a6e' : '#0f766e';
    g.beginPath();
    g.ellipse(sx, sy, rad, rad * 0.78, 0, 0, Math.PI * 2);
    g.fill();

    // Bioluminescent dorsal fin spine & wet highlight
    g.fillStyle = surge ? '#99f6e4' : '#38bdf8';
    g.fillRect(Math.round(sx - 1), Math.round(sy - rad * 0.9), 2.5, 2.2);
    g.fillStyle = '#e0f2fe';
    g.fillRect(Math.round(sx), Math.round(sy - rad * 0.4), 1.5, 1.5);
  }

  // Head Mandibles & Glowing Brine Eyes on segment 0
  const hx = cx + f * 11;
  const hy = cy - 6 + Math.sin(phase) * 1.5;
  g.strokeStyle = '#5eead4';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(hx, hy - 2);
  g.lineTo(hx + f * 5.5, hy - 4.5);
  g.moveTo(hx, hy + 2);
  g.lineTo(hx + f * 5.5, hy + 3.5);
  g.stroke();
  g.fillStyle = surge ? '#ffffff' : '#fde047';
  g.fillRect(Math.round(hx + f * 1.5), Math.round(hy - 2.5), 2, 2);
  g.restore();
}

/* ============================================================================
   7. CISTERN ECHO PILLAR OBELISK & PHASE-3 HEART ABYSSAL SHARDS
   ============================================================================ */
function drawCisternEchoPillar(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number) {
  const pulse = 0.55 + 0.45 * Math.sin(t * 5.2 + cx * 0.02);
  const col = e.color || '#38bdf8';
  g.save();
  // Carved dark basalt obelisk base & bronze mooring collars
  g.fillStyle = '#091822';
  g.fillRect(cx - 15, cy - 52, 30, 52);
  g.fillStyle = '#153140';
  g.fillRect(cx - 11, cy - 48, 22, 44);
  g.fillStyle = '#a67c37';
  g.fillRect(cx - 17, cy - 8, 34, 8);
  g.fillRect(cx - 16, cy - 52, 32, 5);
  // Glowing internal acoustic flute core
  g.fillStyle = col;
  g.globalAlpha = 0.42 + pulse * 0.45;
  g.fillRect(cx - 4, cy - 44, 8, 34);
  g.globalAlpha = 1;
  g.fillStyle = '#ffffff';
  g.fillRect(cx - 1, cy - 42, 2, 30);
  // Floating diamond capstone
  const capY = cy - 60 + Math.sin(t * 4.4 + cx * 0.03) * 2.5;
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(cx, capY - 8);
  g.lineTo(cx + 8, capY);
  g.lineTo(cx, capY + 8);
  g.lineTo(cx - 8, capY);
  g.closePath();
  g.fill();
  g.strokeStyle = '#050b12';
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}

function drawCisternAbyssalCore(g: CanvasRenderingContext2D, e: any, t: number, cx: number, cy: number) {
  const idx = (e.orbitIdx || 0) % 3;
  const hover = Math.sin(t * 5 + idx * 2.1) * 3;
  const py = cy - 16 + hover;
  g.save();
  g.translate(cx, py);

  // Outer energy aura unique per shard
  const glowCols = ['rgba(251, 191, 36, 0.34)', 'rgba(192, 132, 252, 0.34)', 'rgba(56, 189, 248, 0.34)'];
  g.fillStyle = glowCols[idx];
  g.beginPath();
  g.arc(0, 0, 22 + Math.sin(t * 8 + idx) * 3, 0, Math.PI * 2);
  g.fill();

  if (idx === 0) {
    // Shard I: Jagged Stone Crown Monolith (obsidian + blazing gold core)
    g.rotate(Math.sin(t * 1.8) * 0.14);
    g.fillStyle = '#1e293b';
    g.strokeStyle = '#fbbf24';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -22);
    g.lineTo(13, -6);
    g.lineTo(9, 18);
    g.lineTo(0, 22);
    g.lineTo(-9, 18);
    g.lineTo(-13, -6);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#fde047';
    g.beginPath();
    g.moveTo(0, -12);
    g.lineTo(5, 0);
    g.lineTo(0, 12);
    g.lineTo(-5, 0);
    g.closePath();
    g.fill();
  } else if (idx === 1) {
    // Shard II: Fractured Mirror Prism (split silver-violet diamond halves)
    g.rotate(t * 0.9);
    g.fillStyle = '#e0e7ff';
    g.strokeStyle = '#c084fc';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-2, -19);
    g.lineTo(-16, 0);
    g.lineTo(-2, 19);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#a855f7';
    g.beginPath();
    g.moveTo(2, -19);
    g.lineTo(16, 0);
    g.lineTo(2, 19);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillRect(-1.5, -14, 3, 28);
  } else {
    // Shard III: Bronze Sluice Wheel (spiked flooded gear-ring with glowing brine hub)
    g.rotate(-t * 1.45);
    g.strokeStyle = '#d4a84f';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, 0, 14, 0, Math.PI * 2);
    g.stroke();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      g.beginPath();
      g.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
      g.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
      g.stroke();
    }
    g.fillStyle = '#38bdf8';
    g.beginPath();
    g.arc(0, 0, 6.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(0, 0, 2.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/* ============================================================================
   UNIFIED CISTERN RAID ENEMY DISPATCHER
   ============================================================================ */
export function drawCisternEnemy(g: CanvasRenderingContext2D, e: any, t: number): void {
  const cx = Math.round(e.x);
  const cy = Math.round(e.y);
  if (e.isEchoPillar) {
    drawCisternEchoPillar(g, e, t, cx, cy);
    return;
  }
  if (e.isAbyssalCore) {
    drawCisternAbyssalCore(g, e, t, cx, cy);
    return;
  }
  const kind: CisternEnemyKind = normalizeCisternEnemyKind(e.cisternKind || e.spr || e.sprite || 'brine_cantor');
  const f = (e.face || ((e.vx || 0) < -2 ? -1 : 1)) < 0 ? -1 : 1;

  // Ground / water reflection shadow sized to the enemy's footprint
  g.save();
  g.fillStyle = 'rgba(2, 10, 18, 0.52)';
  const shW = kind === 'anchor_dredger' || kind === 'salt_veined_sentinel' ? 22 : kind === 'riptide_larva' ? 18 : 14;
  g.beginPath();
  g.ellipse(cx, cy, shW, 3.6, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  if (kind === 'brine_cantor') {
    drawBrineCantor(g, e, t, cx, cy, f);
  } else if (kind === 'looking_glass_husk') {
    drawLookingGlassHusk(g, e, t, cx, cy, f);
  } else if (kind === 'anchor_dredger') {
    drawAnchorDredger(g, e, t, cx, cy, f);
  } else if (kind === 'echo_bell_drone') {
    drawEchoBellDrone(g, e, t, cx, cy);
  } else if (kind === 'salt_veined_sentinel') {
    drawSaltVeinedSentinel(g, e, t, cx, cy, f);
  } else {
    drawRiptideLarva(g, e, t, cx, cy, f);
  }
}
