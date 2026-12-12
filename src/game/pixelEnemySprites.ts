/* eslint-disable @typescript-eslint/no-explicit-any */
/* ============================================================================
   TERRARIA / CALAMITY-GRADE PIXEL-ART ENEMY SPRITE RENDERER (ALL 24 ARCHETYPES)
   Every single enemy archetype has a bold, unmistakable Terraria/Calamity
   silhouette, 5-tone hue-shifted ramps, Bayer dithering, glowing eyes/cores,
   layered armor/anatomy, bespoke elemental caster headdresses & weapons,
   and crisp 1px #090b14 outlines scaled generously for unmistakable detail!
   ============================================================================ */
import { ELEM_META, type ElementType } from './enemyDefs';
import { ENEMY_MODIFIERS } from './draftSystem';
import { makeRamp, getCachedSprite, blitSprite } from './pixelSpriteEngine';
import { drawCisternEnemy } from './cisternEnemySprites';

function drawDummySprite(g: CanvasRenderingContext2D, e: any) {
  const spr = getCachedSprite('enemy_dummy_v3', 44, 60, (pc) => {
    const wood = makeRamp('#7d5232');
    const straw = makeRamp('#d4ab62');
    const steel = makeRamp('#7f8eb0');
    const cx = 22;
    pc.shadedRect(cx - 13, 52, 26, 6, wood);
    pc.shadedRect(cx - 3, 28, 6, 25, wood);
    pc.shadedRect(cx - 16, 21, 32, 5, wood);
    pc.shadedEllipse(cx, 29, 10, 13, straw);
    pc.shadedRect(cx - 10, 26, 20, 3, steel);
    pc.circle(cx, 28, 5, '#b8293b');
    pc.circle(cx, 28, 3, '#f4f8ff');
    pc.circle(cx, 28, 1, '#b8293b');
    pc.shadedEllipse(cx, 13, 7, 7, straw);
    pc.shadedRect(cx - 8, 5, 16, 8, steel);
    pc.rect(cx - 5, 10, 10, 2, '#090b14');
    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
  blitSprite(g, spr, Math.round(e.x), Math.round(e.y), 0.55, false, 0.5, 1.0);
}

function buildEnemyPixelSprite(
  spr: string,
  baseCol: string,
  accentCol: string,
  frame: number
): HTMLCanvasElement {
  const isLarge =
    spr === 'colossus' ||
    spr === 'golem' ||
    spr === 'plaguehulk' ||
    spr === 'bastion' ||
    spr === 'brute' ||
    spr === 'valkyrie' ||
    spr === 'flux_harbinger';
  const W = isLarge ? 72 : 60;
  const H = isLarge ? 72 : 60;
  const key = `en_v3_${spr}_${baseCol}_${accentCol}_${frame}`;

  return getCachedSprite(key, W, H, (pc) => {
    const main = makeRamp(baseCol);
    const acc = makeRamp(accentCol);
    const steel = makeRamp('#8394ba');
    const bone = makeRamp('#e6edf8');
    const gold = makeRamp('#f2c14e');
    const darkArmor = makeRamp('#2d334a');
    const cx = Math.floor(W / 2);
    const step = frame === 0 ? 3 : frame === 1 ? 0 : -3;
    const bob = frame === 1 ? -2 : 0;

    if (spr === 'plaguehulk') {
      // Colossal Bubbling Toxic Sludge Juggernaut with floating skull inside translucent ooze!
      const squish = frame === 1 ? 3 : 0;
      pc.shadedEllipse(cx, 51 + squish * 0.5, 27 + squish, 16 - squish * 0.4, main);
      pc.shadedEllipse(cx - 2, 37 + bob, 21, 18, main);
      // Translucent ooze interior + trapped floating skull!
      pc.ditherRect(cx - 12, 26 + bob, 24, 16, main.mid, acc.light, 0.35);
      pc.shadedEllipse(cx - 7, 29 + bob, 4, 4, bone);
      pc.px(cx - 8, 29 + bob, '#090b14');
      pc.px(cx - 5, 29 + bob, '#090b14');
      // Bubbling toxic pustules & drips
      pc.shadedEllipse(cx - 13, 22 + bob, 6, 6, acc);
      pc.shadedEllipse(cx + 11, 21 + bob, 7, 6, acc);
      pc.shadedEllipse(cx + 18, 38, 5, 5, acc);
      pc.sparkle(cx - 14, 20 + bob, '#ffffff');
      pc.sparkle(cx + 10, 19 + bob, '#ffffff');
      // Wide serrated fang maw + glaring yellow eyes
      pc.shadedPoly([[cx - 13, 41 + bob], [cx + 13, 41 + bob], [cx + 10, 52 + bob], [cx - 10, 52 + bob]], makeRamp('#1c0c24'));
      for (let tx = cx - 10; tx <= cx + 8; tx += 4) {
        pc.rect(tx, 41 + bob, 2, 4, bone.light);
        pc.rect(tx + 1, 48 + bob, 2, 4, bone.mid);
      }
      pc.rect(cx - 9, 32 + bob, 5, 4, '#090b14');
      pc.rect(cx + 5, 32 + bob, 5, 4, '#090b14');
      pc.rect(cx - 8, 33 + bob, 3, 2, '#ffe066');
      pc.rect(cx + 6, 33 + bob, 3, 2, '#ffe066');
      pc.rect(cx - 19, 61, 5, 7, main.dark);
      pc.rect(cx + 13, 60, 6, 8, main.mid);
    } else if (spr === 'flux_harbinger') {
      // Levitating Prismatic Brand-Wraith with faceted crystal torso, void-gold halo crown & twin flux prism wings!
      const prismCyan = makeRamp('#38bdf8');
      const prismPink = makeRamp('#f472b6');
      const voidRobes = makeRamp('#311859');
      // Flowing tattered void-gold astral mantle
      pc.shadedPoly([[cx - 12, 34 + bob], [cx + 12, 34 + bob], [cx + 18, 62], [cx + 4, 56], [cx, 66], [cx - 5, 56], [cx - 18, 62]], voidRobes);
      pc.line(cx - 14, 56, cx - 10, 38 + bob, gold.light, 1);
      pc.line(cx + 14, 56, cx + 10, 38 + bob, gold.light, 1);
      // Floating crystalline prism wings
      const wingShift = frame === 1 ? -3 : 0;
      pc.shadedPoly([[cx - 14, 24 + bob], [cx - 31, 14 + wingShift], [cx - 27, 31 + bob], [cx - 15, 34 + bob]], prismCyan);
      pc.shadedPoly([[cx + 14, 24 + bob], [cx + 31, 14 + wingShift], [cx + 27, 31 + bob], [cx + 15, 34 + bob]], prismPink);
      pc.shadedPoly([[cx - 14, 34 + bob], [cx - 26, 40 - wingShift], [cx - 18, 48 + bob]], prismPink);
      pc.shadedPoly([[cx + 14, 34 + bob], [cx + 26, 40 - wingShift], [cx + 18, 48 + bob]], prismCyan);
      // Faceted hexagonal crystal core torso
      pc.shadedPoly([[cx, 20 + bob], [cx + 11, 29 + bob], [cx + 9, 43 + bob], [cx, 50 + bob], [cx - 9, 43 + bob], [cx - 11, 29 + bob]], main);
      pc.shadedPoly([[cx, 25 + bob], [cx + 6, 33 + bob], [cx, 42 + bob], [cx - 6, 33 + bob]], prismCyan);
      pc.rect(cx - 2, 31 + bob, 4, 4, '#ffffff');
      // Gilded Astrolabe Crown & Faceless Void-Crystal Visor
      pc.shadedPoly([[cx, 5 + bob], [cx + 9, 13 + bob], [cx + 7, 22 + bob], [cx - 7, 22 + bob], [cx - 9, 13 + bob]], gold);
      pc.shadedPoly([[cx, 8 + bob], [cx + 6, 14 + bob], [cx, 20 + bob], [cx - 6, 14 + bob]], makeRamp('#140b29'));
      pc.rect(cx - 4, 13 + bob, 8, 2, '#7fe0ff');
      pc.sparkle(cx, 13 + bob, '#ffffff');
      pc.sparkle(cx - 26, 17 + wingShift, '#ffffff');
      pc.sparkle(cx + 26, 17 + wingShift, '#fde047');
    } else if (spr === 'weaver') {
      // Convoluted Brain-Eye Horror (IMG_1477 inspired!) with pulsing folds & 6 animated tentacles
      const sway = frame === 0 ? -3 : frame === 1 ? 0 : 3;
      for (let i = -2; i <= 2; i++) {
        const tx = cx + i * 7;
        const tipX = tx + (i % 2 === 0 ? sway : -sway) * 2;
        pc.line(tx, 34 + bob, tipX, 55, acc.mid, 3);
        pc.line(tx, 35 + bob, tipX, 54, acc.light, 1);
        pc.circle(tipX, 55, 2, acc.glint);
      }
      // Lobed pink/crimson/violet convoluted brain mass
      pc.shadedEllipse(cx, 22 + bob, 20, 16, main);
      pc.shadedEllipse(cx - 11, 18 + bob, 9, 9, main);
      pc.shadedEllipse(cx + 11, 18 + bob, 9, 9, main);
      // Deep wrinkled cerebral sulci grooves
      pc.line(cx - 15, 14 + bob, cx - 4, 18 + bob, main.deep, 2);
      pc.line(cx - 16, 23 + bob, cx - 5, 26 + bob, main.deep, 2);
      pc.line(cx + 4, 12 + bob, cx + 15, 17 + bob, main.deep, 2);
      pc.line(cx + 5, 24 + bob, cx + 16, 21 + bob, main.deep, 2);
      pc.line(cx - 2, 8 + bob, cx - 2, 16 + bob, main.deep, 2);
      // Huge bloodshot staring central eye
      pc.shadedEllipse(cx + 2, 23 + bob, 8, 7, makeRamp('#f8fafc'));
      pc.px(cx - 3, 22 + bob, '#ff4d6d');
      pc.px(cx + 7, 25 + bob, '#ff4d6d');
      pc.shadedEllipse(cx + 3, 23 + bob, 4, 4, acc);
      pc.rect(cx + 3, 22 + bob, 2, 3, '#090b14');
      pc.px(cx + 1, 20 + bob, '#ffffff');
    } else if (spr === 'valkyrie') {
      // Sweeping Winged Battle-Valkyrie with golden halo, feather-layered wings & lightning lance
      const flap = frame === 0 ? -6 : frame === 1 ? 0 : 6;
      for (const dir of [-1, 1]) {
        pc.shadedPoly(
          [
            [cx + dir * 6, 30 + bob],
            [cx + dir * 34, 10 + flap],
            [cx + dir * 32, 26 + flap],
            [cx + dir * 23, 38 + flap * 0.5],
            [cx + dir * 7, 40 + bob]
          ],
          makeRamp('#eef4ff')
        );
        pc.line(cx + dir * 8, 28 + bob, cx + dir * 31, 14 + flap, acc.light, 2);
        pc.line(cx + dir * 9, 34 + bob, cx + dir * 27, 25 + flap, gold.light, 1);
      }
      pc.shadedRect(cx - 7, 48, 5, 18, steel);
      pc.shadedRect(cx + 2, 48, 5, 18, steel);
      pc.shadedPoly([[cx - 10, 39 + bob], [cx + 10, 39 + bob], [cx + 14, 52 + bob], [cx - 14, 52 + bob]], main);
      pc.shadedRect(cx - 9, 24 + bob, 18, 17, steel);
      pc.shadedRect(cx - 4, 26 + bob, 8, 13, gold);
      // Halo & Winged Greathelm
      pc.shadedEllipse(cx, 8 + bob, 9, 2, gold);
      pc.shadedEllipse(cx, 17 + bob, 8, 8, steel);
      pc.shadedPoly([[cx - 7, 15 + bob], [cx - 17, 5 + bob], [cx - 9, 20 + bob]], gold);
      pc.shadedPoly([[cx + 7, 15 + bob], [cx + 17, 5 + bob], [cx + 9, 20 + bob]], gold);
      pc.rect(cx - 4, 16 + bob, 8, 3, '#090b14');
      pc.rect(cx, 16 + bob, 4, 2, acc.glint);
      // Crackling Valkyrie War-Lance
      pc.line(cx + 14, 8 + bob, cx + 14, 62, gold.dark, 3);
      pc.shadedPoly([[cx + 14, 1 + bob], [cx + 20, 14 + bob], [cx + 8, 14 + bob]], acc);
      pc.sparkle(cx + 14, 6 + bob, '#ffffff');
    } else if (spr === 'flyer') {
      // Dread-Wyvern / Horned Gargoyle-Drake with huge scalloped wings, fangs & scorpion barb tail
      const flap = frame === 0 ? -9 : frame === 1 ? -1 : 8;
      for (const dir of [-1, 1]) {
        pc.shadedPoly(
          [
            [cx + dir * 5, 27],
            [cx + dir * 28, 10 + flap],
            [cx + dir * 26, 27 + flap],
            [cx + dir * 18, 25 + flap * 0.5],
            [cx + dir * 11, 35],
            [cx + dir * 5, 31]
          ],
          main
        );
        pc.line(cx + dir * 6, 26, cx + dir * 26, 12 + flap, acc.light, 2);
        pc.line(cx + dir * 10, 29, cx + dir * 22, 24 + flap, main.deep, 1);
      }
      pc.shadedEllipse(cx, 30, 9, 10, main);
      pc.shadedRect(cx - 5, 25, 10, 9, acc); // glowing elemental chest
      pc.shadedPoly([[cx, 38], [cx - 7, 49], [cx + 3, 54], [cx + 5, 40]], main);
      pc.shadedPoly([[cx - 5, 50], [cx + 6, 56], [cx - 2, 54]], acc);
      // Horned drake snout & fierce glowing eye
      pc.shadedEllipse(cx + 2, 19, 8, 6, main);
      pc.line(cx - 4, 14, cx - 10, 7, bone.light, 2);
      pc.line(cx + 5, 14, cx + 11, 7, bone.light, 2);
      pc.rect(cx + 3, 17, 4, 3, acc.glint);
      pc.px(cx + 5, 18, '#ffffff');
      pc.rect(cx + 5, 23, 5, 2, bone.light);
    } else if (spr === 'imp') {
      // Winged Cinder-Fiend Imp with curling ram horns, bat wings, wicked grin & blazing pitchfork
      const flap = frame === 0 ? -6 : frame === 1 ? 0 : 6;
      for (const dir of [-1, 1]) {
        pc.shadedPoly([[cx + dir * 5, 27], [cx + dir * 24, 13 + flap], [cx + dir * 19, 31 + flap], [cx + dir * 6, 32]], makeRamp('#5e1928'));
      }
      pc.shadedRect(cx - 6, 39 + bob, 5, 13, main);
      pc.shadedRect(cx + 1, 39 + bob, 5, 13, main);
      pc.shadedEllipse(cx, 31 + bob, 9, 10, main);
      pc.shadedEllipse(cx, 18 + bob, 8, 7, main);
      pc.line(cx - 5, 12 + bob, cx - 11, 5 + bob, bone.light, 2);
      pc.line(cx + 5, 12 + bob, cx + 11, 5 + bob, bone.light, 2);
      pc.rect(cx - 4, 16 + bob, 3, 3, '#ffe066');
      pc.rect(cx + 2, 16 + bob, 3, 3, '#ffe066');
      pc.hline(cx - 3, 22 + bob, 7, bone.light);
      // Blazing pitchfork
      pc.line(cx + 13, 12 + bob, cx + 12, 50, '#4a2e24', 2);
      pc.rect(cx + 8, 10 + bob, 10, 3, acc.light);
      pc.vline(cx + 8, 4 + bob, 7, acc.glint);
      pc.vline(cx + 13, 3 + bob, 8, '#ffffff');
      pc.vline(cx + 17, 4 + bob, 7, acc.glint);
    } else if (spr === 'colossus' || spr === 'golem') {
      // Massive 72x72 Crystal-Spired Monolith Titan OR Riveted Blast-Furnace Iron Golem!
      const isGolem = spr === 'golem';
      pc.shadedRect(cx - 17, 48 + (frame === 0 ? 3 : 0), 13, 20, main);
      pc.shadedRect(cx + 4, 48 + (frame === 2 ? 3 : 0), 13, 20, main);
      pc.shadedPoly([[cx - 24, 17 + bob], [cx + 24, 17 + bob], [cx + 19, 51 + bob], [cx - 19, 51 + bob]], main);
      // Colossal fist gauntlets with glowing knuckles
      pc.shadedRect(cx - 33, 24 + bob + step, 11, 26, isGolem ? steel : main);
      pc.shadedRect(cx + 22, 24 + bob - step, 11, 26, isGolem ? steel : main);
      pc.hline(cx - 32, 46 + bob + step, 9, acc.glint);
      pc.hline(cx + 23, 46 + bob - step, 9, acc.glint);
      if (isGolem) {
        // Smokestacks on shoulders
        pc.shadedRect(cx - 20, 6 + bob, 6, 13, darkArmor);
        pc.shadedRect(cx + 14, 6 + bob, 6, 13, darkArmor);
        pc.circle(cx - 17, 4 + bob, 3, acc.light);
        pc.circle(cx + 17, 4 + bob, 3, acc.light);
        // Roaring molten furnace grate in chest
        pc.rect(cx - 11, 26 + bob, 22, 15, '#140f18');
        pc.shadedRect(cx - 9, 28 + bob, 18, 11, acc);
        pc.vline(cx - 3, 26 + bob, 15, '#2a2230');
        pc.vline(cx + 3, 26 + bob, 15, '#2a2230');
        pc.shadedEllipse(cx, 13 + bob, 10, 8, steel);
        pc.rect(cx - 7, 12 + bob, 14, 3, acc.glint);
      } else {
        // Floating crystalline monolith shoulder spires & luminous core
        pc.shadedPoly([[cx - 20, 19 + bob], [cx - 28, 3 + bob], [cx - 10, 15 + bob]], acc);
        pc.shadedPoly([[cx + 20, 19 + bob], [cx + 28, 3 + bob], [cx + 10, 15 + bob]], acc);
        pc.shadedPoly([[cx - 6, 17 + bob], [cx, 1 + bob], [cx + 6, 17 + bob]], acc);
        pc.shadedPoly([[cx, 22 + bob], [cx + 10, 34 + bob], [cx, 46 + bob], [cx - 10, 34 + bob]], acc);
        pc.sparkle(cx, 33 + bob, '#ffffff');
      }
    } else if (spr === 'bastion') {
      // Horned Gothic Dread-Paladin Juggernaut with massive Heraldic Tower Shield!
      pc.shadedRect(cx - 12, 48, 8, 19, main);
      pc.shadedRect(cx + 4, 48, 8, 19, main);
      pc.shadedPoly([[cx - 18, 22 + bob], [cx + 18, 22 + bob], [cx + 15, 50 + bob], [cx - 15, 50 + bob]], main);
      pc.shadedEllipse(cx - 19, 26 + bob, 9, 8, steel);
      pc.shadedEllipse(cx + 19, 26 + bob, 9, 8, steel);
      pc.shadedRect(cx - 9, 9 + bob, 18, 15, steel);
      pc.line(cx - 9, 12 + bob, cx - 18, 4 + bob, gold.light, 3);
      pc.line(cx + 9, 12 + bob, cx + 18, 4 + bob, gold.light, 3);
      pc.rect(cx - 6, 15 + bob, 12, 3, '#090b14');
      pc.rect(cx - 4, 16 + bob, 8, 2, acc.glint);
      // Giant Tower Shield
      pc.shadedPoly([[cx + 5, 20 + bob], [cx + 28, 20 + bob], [cx + 28, 50 + bob], [cx + 16, 62 + bob], [cx + 5, 50 + bob]], steel);
      pc.shadedRect(cx + 14, 24 + bob, 5, 30, gold);
      pc.shadedRect(cx + 8, 35 + bob, 17, 5, gold);
      pc.circle(cx + 16, 37 + bob, 4, acc.light);
    } else if (spr === 'brute') {
      // Hunchbacked Spiked War-Ogre Berserker with tusks, bone pauldrons & colossal notched cleaver
      pc.shadedRect(cx - 13 + step, 48, 9, 19, main);
      pc.shadedRect(cx + 4 - step, 48, 9, 19, main);
      pc.shadedPoly([[cx - 20, 20 + bob], [cx + 20, 20 + bob], [cx + 16, 50 + bob], [cx - 16, 50 + bob]], main);
      pc.shadedEllipse(cx - 18, 23 + bob, 8, 7, bone);
      pc.shadedEllipse(cx + 18, 23 + bob, 8, 7, bone);
      pc.line(cx - 14, 22 + bob, cx + 14, 48 + bob, '#4f3020', 4);
      pc.shadedEllipse(cx, 14 + bob, 9, 8, main);
      pc.shadedPoly([[cx - 7, 11 + bob], [cx - 17, 2 + bob], [cx - 10, 15 + bob]], bone);
      pc.shadedPoly([[cx + 7, 11 + bob], [cx + 17, 2 + bob], [cx + 10, 15 + bob]], bone);
      pc.rect(cx + 1, 13 + bob, 5, 3, '#ff4d5e');
      pc.rect(cx + 2, 18 + bob, 3, 3, bone.light); // lower tusk
      // Colossal Notched War-Cleaver
      pc.line(cx + 19, 10 + bob, cx + 17, 58, '#5e3b24', 3);
      pc.shadedPoly([[cx + 19, 8 + bob], [cx + 34, 6 + bob], [cx + 32, 32 + bob], [cx + 19, 27 + bob]], steel);
      pc.line(cx + 33, 8 + bob, cx + 31, 30 + bob, acc.glint, 2);
    } else if (spr === 'mite') {
      // Armored Chitin Crystal-Scarab Arachnid with 6 scuttling legs & glowing venom sac
      const legY = frame === 1 ? 54 : 50;
      for (let i = -2; i <= 2; i++) {
        pc.line(cx + i * 6, 44, cx + i * 9, legY + (i % 2) * 3, main.deep, 2);
      }
      pc.shadedEllipse(cx - 3, 40 + bob, 17, 11, main);
      pc.shadedEllipse(cx - 10, 38 + bob, 8, 7, acc); // pulsing venom sac
      pc.shadedPoly([[cx - 4, 31 + bob], [cx - 9, 18 + bob], [cx + 2, 29 + bob]], acc);
      pc.shadedPoly([[cx + 3, 30 + bob], [cx + 7, 16 + bob], [cx + 10, 30 + bob]], acc);
      pc.shadedPoly([[cx + 12, 41 + bob], [cx + 24, 35 + bob], [cx + 17, 46 + bob]], bone);
      pc.rect(cx + 9, 36 + bob, 4, 3, '#ffe066');
    } else if (spr === 'shardling') {
      // Jagged Floating Prismatic Crystal Construct with orbiting shard-wings & radiant core
      const rot = frame === 0 ? -3 : frame === 1 ? 0 : 3;
      pc.shadedPoly([[cx, 4 + bob], [cx + 16, 26 + bob], [cx, 52 + bob], [cx - 16, 26 + bob]], main);
      pc.shadedPoly([[cx, 12 + bob], [cx + 8, 26 + bob], [cx, 40 + bob], [cx - 8, 26 + bob]], acc);
      pc.sparkle(cx - 2, 22 + bob, '#ffffff');
      pc.shadedPoly([[cx - 23, 18 + rot], [cx - 17, 26 + rot], [cx - 23, 36 + rot], [cx - 27, 26 + rot]], acc);
      pc.shadedPoly([[cx + 23, 34 - rot], [cx + 27, 24 - rot], [cx + 23, 16 - rot], [cx + 17, 24 - rot]], acc);
    } else if (spr === 'wisp') {
      // Spectral Lantern-Wisp / Phantom Eye Spirit with twin swirling flame tails
      const sway = frame === 0 ? -3 : frame === 1 ? 0 : 3;
      pc.shadedPoly([[cx - 13, 27 + bob], [cx, 6 + bob], [cx + 13, 27 + bob], [cx + sway, 53]], main);
      pc.shadedEllipse(cx, 28 + bob, 12, 13, main);
      pc.shadedEllipse(cx, 28 + bob, 7, 8, acc);
      pc.rect(cx - 5, 25 + bob, 4, 4, '#090b14');
      pc.rect(cx + 2, 25 + bob, 4, 4, '#090b14');
      pc.rect(cx - 4, 26 + bob, 2, 2, '#ffffff');
      pc.rect(cx + 3, 26 + bob, 2, 2, '#ffffff');
      pc.sparkle(cx - 17, 20 - sway, '#ffffff', acc.light);
      pc.sparkle(cx + 16, 36 + sway, '#ffffff', acc.light);
    } else if (spr === 'reaper') {
      // Hooded Skeletal Grim-Wraith with exposed glowing ribcage & massive executioner scythe
      pc.shadedPoly([[cx - 13, 20 + bob], [cx + 13, 20 + bob], [cx + 18, 56], [cx + 7, 50], [cx, 58], [cx - 7, 50], [cx - 18, 56]], main);
      // Exposed bone ribcage glowing in torso
      for (let ry = 26; ry <= 36; ry += 4) {
        pc.hline(cx - 6, ry + bob, 12, bone.light);
      }
      pc.shadedEllipse(cx, 15 + bob, 9, 9, main);
      pc.rect(cx - 6, 13 + bob, 12, 7, '#090b14');
      pc.rect(cx - 4, 15 + bob, 3, 2, acc.glint);
      pc.rect(cx + 2, 15 + bob, 3, 2, acc.glint);
      // Enormous curved crescent scythe
      pc.line(cx + 14, 7 + bob, cx + 11, 55, bone.dark, 3);
      pc.shadedPoly([[cx + 14, 6 + bob], [cx + 28, 10 + bob], [cx + 25, 23 + bob], [cx + 18, 14 + bob]], acc);
      pc.line(cx + 27, 11 + bob, cx + 24, 22 + bob, '#ffffff', 1);
    } else if (spr === 'stalker') {
      // Shadow-Mantis Assassin with glowing predatory visor, twin serrated wrist-blades & billowing scarf
      pc.shadedRect(cx - 8 + step, 42, 5, 15, darkArmor);
      pc.shadedRect(cx + 3 - step, 42, 5, 15, darkArmor);
      pc.shadedPoly([[cx - 10, 22 + bob], [cx + 10, 24 + bob], [cx + 8, 43 + bob], [cx - 9, 43 + bob]], main);
      pc.shadedPoly([[cx - 7, 21 + bob], [cx - 26, 15 + step], [cx - 22, 24 + step], [cx - 7, 26 + bob]], acc);
      pc.shadedEllipse(cx + 2, 15 + bob, 7, 7, main);
      pc.rect(cx + 1, 14 + bob, 7, 3, '#090b14');
      pc.rect(cx + 3, 15 + bob, 4, 2, acc.glint);
      // Twin serrated plasma/steel wrist-blades
      pc.line(cx + 9, 31 + bob, cx + 26, 23 + bob, acc.glint, 3);
      pc.line(cx + 11, 30 + bob, cx + 26, 23 + bob, '#ffffff', 1);
      pc.line(cx - 9, 32 + bob, cx - 22, 40 + bob, steel.glint, 2);
    } else if (spr === 'leaper') {
      // Feral Horned Shadow-Panther / Spined Hellhound crouched to pounce
      pc.shadedRect(cx - 14 + step, 42, 5, 15, main);
      pc.shadedRect(cx + 8 - step, 42, 5, 15, main);
      pc.shadedEllipse(cx, 35 + bob, 16, 10, main);
      // Bristling glowing spine ridge
      for (let i = -10; i <= 5; i += 5) {
        pc.shadedPoly([[cx + i, 27 + bob], [cx + i - 3, 18 + bob], [cx + i + 4, 27 + bob]], acc);
      }
      // Snarling fanged beast skull
      pc.shadedEllipse(cx + 14, 28 + bob, 9, 7, main);
      pc.line(cx + 10, 22 + bob, cx + 6, 15 + bob, bone.light, 2);
      pc.rect(cx + 15, 25 + bob, 4, 3, '#ffe066');
      pc.rect(cx + 16, 32 + bob, 7, 3, bone.light);
    } else if (spr === 'pyro') {
      // Cinder Pyromancer with blazing flame-crown headdress & twin orbiting fireballs!
      pc.shadedPoly([[cx - 10, 23 + bob], [cx + 10, 23 + bob], [cx + 15, 56], [cx - 15, 56]], main);
      pc.shadedRect(cx - 3, 25 + bob, 6, 30, gold);
      // Blazing Flame-Brazier Crown
      pc.shadedPoly([[cx - 9, 17 + bob], [cx - 6, 4 + bob], [cx, 12 + bob], [cx + 6, 3 + bob], [cx + 9, 17 + bob]], makeRamp('#ff7a3d'));
      pc.shadedPoly([[cx - 4, 15 + bob], [cx, 6 + bob], [cx + 4, 15 + bob]], makeRamp('#ffe066'));
      pc.rect(cx - 6, 15 + bob, 12, 6, '#090b14');
      pc.rect(cx - 4, 17 + bob, 3, 2, '#ffe066');
      pc.rect(cx + 2, 17 + bob, 3, 2, '#ffe066');
      // Orbiting fireballs
      pc.shadedEllipse(cx + 17, 22 + step, 5, 5, makeRamp('#ff7a3d'));
      pc.px(cx + 17, 21 + step, '#ffffff');
      pc.shadedEllipse(cx - 17, 26 - step, 4, 4, makeRamp('#ffe066'));
    } else if (spr === 'necro') {
      // Skeletal Bone-Lich with horned skull mitre, tattered funeral shroud & glowing soul-lantern staff!
      pc.shadedPoly([[cx - 11, 23 + bob], [cx + 11, 23 + bob], [cx + 16, 56], [cx - 16, 56]], main);
      pc.shadedRect(cx - 4, 24 + bob, 8, 22, bone); // ribcage front
      pc.shadedEllipse(cx, 15 + bob, 8, 8, bone); // bare lich skull!
      pc.line(cx - 6, 10 + bob, cx - 12, 3 + bob, gold.light, 2);
      pc.line(cx + 6, 10 + bob, cx + 12, 3 + bob, gold.light, 2);
      pc.rect(cx - 5, 14 + bob, 3, 3, '#090b14');
      pc.rect(cx + 2, 14 + bob, 3, 3, '#090b14');
      pc.px(cx - 4, 15 + bob, acc.glint);
      pc.px(cx + 3, 15 + bob, acc.glint);
      // Necrotic Soul-Cage Staff
      pc.line(cx + 16, 11 + bob, cx + 15, 55, bone.dark, 2);
      pc.shadedRect(cx + 12, 8 + bob, 8, 10, acc);
      pc.sparkle(cx + 16, 13 + bob, '#ffffff');
    } else if (spr === 'storm') {
      // Crackling Tesla-Coil Stormcaller with brass lightning prongs & arcing halo!
      pc.shadedPoly([[cx - 10, 23 + bob], [cx + 10, 23 + bob], [cx + 14, 56], [cx - 14, 56]], main);
      // Brass Tesla Coils protruding from shoulders
      pc.line(cx - 10, 24 + bob, cx - 19, 10 + bob, gold.mid, 2);
      pc.line(cx + 10, 24 + bob, cx + 19, 10 + bob, gold.mid, 2);
      pc.circle(cx - 19, 9 + bob, 3, '#ffe066');
      pc.circle(cx + 19, 9 + bob, 3, '#ffe066');
      // Crackling electric arc between coils!
      pc.line(cx - 17, 9 + bob, cx, 4 + step, '#ffffff', 1);
      pc.line(cx, 4 + step, cx + 17, 9 + bob, '#ffe066', 2);
      pc.shadedEllipse(cx, 16 + bob, 7, 7, steel);
      pc.rect(cx - 4, 15 + bob, 8, 3, '#ffe066');
    } else if (spr === 'frost') {
      // Glacial Frost Matron with crystalline snowflake halo, sweeping ice-mantle & frosted scepter!
      pc.shadedPoly([[cx - 11, 22 + bob], [cx + 11, 22 + bob], [cx + 18, 56], [cx - 18, 56]], main);
      pc.shadedPoly([[cx - 5, 24 + bob], [cx + 5, 24 + bob], [cx + 8, 54], [cx - 8, 54]], makeRamp('#b8f0ff'));
      // Crystalline ice-crown tiara
      pc.shadedPoly([[cx - 9, 14 + bob], [cx - 6, 4 + bob], [cx, 10 + bob], [cx + 6, 4 + bob], [cx + 9, 14 + bob]], makeRamp('#7fe0ff'));
      pc.shadedEllipse(cx, 16 + bob, 7, 7, makeRamp('#e2f4ff'));
      pc.rect(cx - 3, 15 + bob, 2, 2, '#0284c7');
      pc.rect(cx + 2, 15 + bob, 2, 2, '#0284c7');
      // Frost crystal orb
      pc.shadedPoly([[cx + 17, 12 + step], [cx + 22, 20 + step], [cx + 17, 28 + step], [cx + 12, 20 + step]], makeRamp('#7fe0ff'));
      pc.sparkle(cx + 17, 19 + step, '#ffffff');
    } else if (spr === 'arcmage') {
      // Star-Robed Astral Arcmage with pointed wizard hat, golden astrolabe ring & glowing arcane tome!
      pc.shadedPoly([[cx - 10, 24 + bob], [cx + 10, 24 + bob], [cx + 15, 56], [cx - 15, 56]], main);
      pc.shadedRect(cx - 3, 25 + bob, 6, 28, acc);
      // Tall pointed wizard hat with gold star brim
      pc.shadedPoly([[cx - 13, 16 + bob], [cx + 13, 16 + bob], [cx + 3, 2 + bob]], main);
      pc.hline(cx - 12, 16 + bob, 25, gold.light);
      pc.rect(cx - 5, 17 + bob, 10, 5, '#090b14');
      pc.rect(cx - 3, 19 + bob, 2, 2, acc.glint);
      pc.rect(cx + 2, 19 + bob, 2, 2, acc.glint);
      // Floating Arcane Grimoire & Sparkle
      pc.shadedRect(cx + 13, 20 + step, 10, 12, gold);
      pc.rect(cx + 15, 22 + step, 6, 8, acc.glint);
      pc.sparkle(cx + 18, 16 + step, '#ffffff');
    } else if (spr === 'cryolancer') {
      // Armored Glacial Dragoon Knight with ice-crest helm & colossal frosted spear!
      pc.shadedRect(cx - 8 + step, 42, 6, 15, steel);
      pc.shadedRect(cx + 2 - step, 42, 6, 15, steel);
      pc.shadedRect(cx - 10, 22 + bob, 20, 21, main);
      pc.shadedPoly([[cx - 13, 22 + bob], [cx - 18, 13 + bob], [cx - 7, 24 + bob]], makeRamp('#7fe0ff'));
      pc.shadedPoly([[cx + 13, 22 + bob], [cx + 18, 13 + bob], [cx + 7, 24 + bob]], makeRamp('#7fe0ff'));
      pc.shadedEllipse(cx, 15 + bob, 8, 8, steel);
      pc.rect(cx - 2, 14 + bob, 8, 3, '#090b14');
      pc.rect(cx + 2, 15 + bob, 4, 2, '#7fe0ff');
      // Colossal Ice Dragoon Lance
      pc.line(cx + 15, 10 + bob, cx + 14, 56, steel.dark, 3);
      pc.shadedPoly([[cx + 15, 1 + bob], [cx + 22, 18 + bob], [cx + 8, 18 + bob]], makeRamp('#7fe0ff'));
      pc.vline(cx + 15, 4 + bob, 12, '#ffffff');
    } else if (spr === 'shooter') {
      // Hooded Clockwork Arbalest Ranger with shoulder quiver, glowing monocle-scope & heavy crossbow!
      pc.shadedRect(cx - 7 + step, 42, 5, 15, main);
      pc.shadedRect(cx + 2 - step, 42, 5, 15, main);
      pc.shadedRect(cx - 13, 20 + bob, 5, 14, makeRamp('#7d5232')); // arrow quiver on back
      pc.shadedPoly([[cx - 10, 23 + bob], [cx + 9, 23 + bob], [cx + 8, 43 + bob], [cx - 11, 44 + bob]], main);
      pc.shadedEllipse(cx, 16 + bob, 8, 8, main);
      pc.rect(cx, 15 + bob, 6, 3, '#090b14');
      pc.circle(cx + 4, 16 + bob, 2, acc.glint); // glowing狙 sniper optic
      // Heavy Drawn Crossbow / Recurve Bow
      pc.line(cx + 13, 17 + bob, cx + 13, 41 + bob, '#e2e8f0', 1);
      pc.line(cx + 13, 17 + bob, cx + 21, 29 + bob, gold.mid, 3);
      pc.line(cx + 21, 29 + bob, cx + 13, 41 + bob, gold.mid, 3);
      pc.line(cx + 6, 29 + bob, cx + 25, 29 + bob, acc.glint, 2);
      pc.px(cx + 25, 29 + bob, '#ffffff');
    } else if (spr === 'sentinel') {
      // Gilded Automaton Halberdier Knight with crimson/elemental plume & tall runed polearm!
      pc.shadedRect(cx - 8 + step, 42, 6, 15, steel);
      pc.shadedRect(cx + 2 - step, 42, 6, 15, steel);
      pc.shadedRect(cx - 10, 22 + bob, 20, 21, main);
      pc.shadedRect(cx - 4, 24 + bob, 8, 16, gold);
      pc.circle(cx, 31 + bob, 3, acc.glint);
      pc.shadedEllipse(cx, 14 + bob, 8, 8, steel);
      pc.shadedPoly([[cx - 2, 6 + bob], [cx - 15, 2 + bob], [cx - 9, 12 + bob]], acc);
      pc.rect(cx - 1, 13 + bob, 8, 3, '#090b14');
      pc.rect(cx + 2, 14 + bob, 4, 2, acc.glint);
      pc.line(cx + 14, 6 + bob, cx + 14, 56, '#6e4c30', 3);
      pc.shadedPoly([[cx + 14, 4 + bob], [cx + 25, 11 + bob], [cx + 22, 24 + bob], [cx + 14, 18 + bob]], steel);
      pc.line(cx + 24, 11 + bob, cx + 21, 22 + bob, acc.glint, 2);
    } else if (spr === 'drowned_acolyte') {
      // CISTERN RAID: Drowned Acolyte — soaked teal-navy cowl, barnacle censer staff, dripping brine tendrils
      const robe = makeRamp('#1b4557');
      const kelp = makeRamp('#2d6e66');
      const glow = makeRamp('#6ee7ff');
      pc.shadedPoly([[cx - 10, 20 + bob], [cx + 10, 20 + bob], [cx + 14, 56], [cx + 4, 51], [cx, 57], [cx - 6, 52], [cx - 14, 56]], robe);
      pc.shadedPoly([[cx - 7, 26 + bob], [cx + 7, 26 + bob], [cx + 9, 48], [cx - 9, 48]], kelp);
      pc.shadedEllipse(cx, 14 + bob, 9, 9, robe);
      pc.rect(cx - 5, 12 + bob, 10, 6, '#08141c');
      pc.rect(cx - 3, 14 + bob, 2, 2, glow.glint);
      pc.rect(cx + 2, 14 + bob, 2, 2, glow.glint);
      // Censer staff with glowing brine orb
      pc.line(cx + 13, 8 + bob, cx + 13, 55, '#594230', 2);
      pc.shadedEllipse(cx + 13, 10 + bob, 5, 5, glow);
      pc.px(cx + 12, 9 + bob, '#ffffff');
    } else if (spr === 'mirror_husk') {
      // CISTERN RAID: Mirror Husk — fractured silver looking-glass stalker with crimson-violet gaze & glass blade arms
      const glass = makeRamp('#c7d9ee');
      const shade = makeRamp('#333d57');
      const glare = makeRamp('#f43f5e');
      pc.shadedRect(cx - 7 + step, 40, 5, 17, shade);
      pc.shadedRect(cx + 2 - step, 40, 5, 17, shade);
      pc.shadedPoly([[cx - 9, 20 + bob], [cx + 9, 20 + bob], [cx + 7, 42], [cx - 7, 42]], glass);
      pc.line(cx - 6, 24 + bob, cx + 5, 36 + bob, '#090b14', 1); // mirror fracture crack
      // Fractured looking-glass oval faceplate
      pc.shadedEllipse(cx, 12 + bob, 7, 9, glass);
      pc.line(cx - 4, 7 + bob, cx + 3, 18 + bob, '#090b14', 1);
      pc.rect(cx - 3, 11 + bob, 6, 2, glare.glint);
      // Twin jagged mirror-blade arms
      pc.shadedPoly([[cx + 9, 24 + bob], [cx + 24, 18 + bob], [cx + 18, 30 + bob]], glass);
      pc.shadedPoly([[cx - 9, 26 + bob], [cx - 21, 32 + bob], [cx - 12, 34 + bob]], glass);
    } else if (spr === 'cistern_dredger') {
      // CISTERN RAID: Cistern Dredger — hulking diving-bell brute with caged lantern helm & iron anchor maul
      const bronze = makeRamp('#7d5e3a');
      const iron = makeRamp('#465669');
      const lamp = makeRamp('#fbbf24');
      pc.shadedRect(cx - 11 + step, 41, 8, 16, iron);
      pc.shadedRect(cx + 3 - step, 41, 8, 16, iron);
      pc.shadedRect(cx - 14, 20 + bob, 28, 23, iron);
      pc.shadedEllipse(cx - 15, 25 + bob, 6, 6, bronze);
      pc.shadedEllipse(cx + 15, 25 + bob, 6, 6, bronze);
      // Caged Diving-Bell Helm
      pc.shadedEllipse(cx, 13 + bob, 9, 9, bronze);
      pc.shadedRect(cx - 6, 10 + bob, 12, 6, lamp);
      pc.vline(cx - 2, 10 + bob, 6, bronze.dark);
      pc.vline(cx + 2, 10 + bob, 6, bronze.dark);
      // Colossal Iron Anchor Maul
      pc.line(cx + 15, 10 + bob, cx + 15, 52, iron.mid, 3);
      pc.shadedPoly([[cx + 7, 14 + bob], [cx + 24, 14 + bob], [cx + 20, 22 + bob], [cx + 11, 22 + bob]], iron);
      pc.circle(cx + 15, 9 + bob, 3, bronze.light);
    } else if (spr === 'echo_construct') {
      // CISTERN RAID: Echo Construct — hovering octahedral prism automaton with brass rings & harmonic core
      const brass = makeRamp('#d4a146');
      const prism = makeRamp('#38bdf8');
      const core = makeRamp('#c084fc');
      pc.circle(cx, 28 + bob, 16, brass.dark);
      pc.circle(cx, 28 + bob, 13, '#090b14');
      pc.shadedPoly([[cx, 10 + bob], [cx + 14, 28 + bob], [cx, 46 + bob], [cx - 14, 28 + bob]], prism);
      pc.shadedEllipse(cx, 28 + bob, 6, 6, core);
      pc.circle(cx, 28 + bob, 2.5, '#ffffff');
      pc.sparkle(cx + 16, 16 - bob * 2, '#6ee7ff', '#ffffff');
    } else {
      // 'walker' — Terraria Armored Hollow Crusader / Horned Dread-Knight with buckler & glowing notched blade!
      pc.shadedRect(cx - 8 + step, 42, 6, 15, main);
      pc.shadedRect(cx + 2 - step, 42, 6, 15, main);
      pc.shadedRect(cx - 10, 22 + bob, 20, 20, main);
      pc.shadedEllipse(cx - 12, 25 + bob, 6, 5, steel);
      pc.shadedEllipse(cx + 12, 25 + bob, 6, 5, steel);
      pc.shadedRect(cx - 9, 36 + bob, 18, 4, gold);
      // Horned Knight Greathelm
      pc.shadedEllipse(cx, 14 + bob, 8, 8, steel);
      pc.line(cx - 6, 10 + bob, cx - 14, 4 + bob, bone.light, 2);
      pc.line(cx + 6, 10 + bob, cx + 14, 4 + bob, bone.light, 2);
      pc.rect(cx - 2, 13 + bob, 9, 3, '#090b14');
      pc.rect(cx + 2, 14 + bob, 4, 2, acc.glint);
      // Gleaming Runed Broadsword
      pc.line(cx + 12, 29 + bob, cx + 26, 14 + bob, steel.light, 4);
      pc.line(cx + 13, 28 + bob, cx + 26, 14 + bob, '#ffffff', 1);
      pc.line(cx + 9, 25 + bob, cx + 16, 33 + bob, gold.light, 3);
    }

    pc.applyPixelBevel(0.2);
    pc.autoOutline('#090b14');
  });
}

export function drawDetailedEnemyArt(g: CanvasRenderingContext2D, e: any, t: number) {
  if (e.type === 'dummy') {
    drawDummySprite(g, e);
    return;
  }
  if (e.cisternKind || String(e.spr || e.sprite || '').startsWith('cistern_')) {
    drawCisternEnemy(g, e, t);
    return;
  }
  const x = Math.round(e.x);
  const y = Math.round(e.y);
  const w = Math.max(12, Math.round(e.w || 16));
  const h = Math.max(12, Math.round(e.h || 18));
  const f = (e.vx || 0) < -2 ? -1 : 1;
  const spr =
    e.type === 'boss'
      ? e.spr || (e.kind === 'matron' ? 'flyer' : e.kind === 'warden' ? 'shooter' : 'walker')
      : e.sprite || 'walker';
  const frozen = !!(e.st?.freeze?.t > 0);
  const winding = (e.wind || 0) > 0;
  const baseCol = frozen ? '#7fe0ff' : winding ? '#ffe066' : e.color || '#7c628c';
  const elemMeta = e.elem && ELEM_META[e.elem as ElementType] ? ELEM_META[e.elem as ElementType] : null;
  const accentCol = frozen ? '#ffffff' : elemMeta ? elemMeta.color : '#ff7a3d';
  const frame = Math.floor(t * 6 + (e.seed || Math.abs(e.x || 0) * 0.1)) % 3;

  // Ground shadow
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.44)';
  g.beginPath();
  g.ellipse(x, y, Math.max(8, w * 0.64), 3.1, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  const canvas = buildEnemyPixelSprite(spr, baseCol, accentCol, frame);
  // Generous Terraria visual scale so every enemy's pixel craft is crisp and unmistakable!
  const targetH = Math.max(h * 1.48, 28);
  const scale = Math.max(0.5, Math.min(1.25, targetH / canvas.height));
  const floatOff =
    spr === 'flyer' || spr === 'wisp' || spr === 'shardling' || spr === 'weaver' || spr === 'reaper' || spr === 'imp' || spr === 'valkyrie' || spr === 'echo_construct' || spr === 'flux_harbinger'
      ? Math.sin(t * 4.5 + (e.x || 0) * 0.05) * (spr === 'flux_harbinger' ? 4.2 : 2.5)
      : 0;

  // Bespoke animated prismatic aura & orbiting crystal shards for the rare Flux Weaver Harbinger!
  if (spr === 'flux_harbinger') {
    const cy = y - targetH * 0.52 + floatOff;
    g.save();
    const grad = g.createRadialGradient(x, cy, 2, x, cy, 26);
    grad.addColorStop(0, 'rgba(244,114,182,0.42)');
    grad.addColorStop(0.55, 'rgba(168,85,247,0.22)');
    grad.addColorStop(1, 'rgba(56,189,248,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, cy, 26, 0, Math.PI * 2);
    g.fill();
    // Dual counter-rotating void-gold flux rings
    g.strokeStyle = 'rgba(253,224,71,0.58)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(x, cy, 20, 6.5, Math.sin(t * 1.4) * 0.35, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(56,189,248,0.55)';
    g.beginPath();
    g.ellipse(x, cy, 18, 6.0, -Math.sin(t * 1.4) * 0.35 + 1.1, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }

  blitSprite(g, canvas, x, y + floatOff, scale, f < 0, 0.5, 1.0);

  if (spr === 'flux_harbinger') {
    // 4 orbiting prismatic brand shards rendered in front/behind
    const cy = y - targetH * 0.52 + floatOff;
    const shardCols = ['#f472b6', '#38bdf8', '#fde047', '#c084fc'];
    g.save();
    for (let si = 0; si < 4; si++) {
      const ang = t * 2.8 + (si * Math.PI) / 2;
      const sx = x + Math.cos(ang) * 21;
      const sy = cy + Math.sin(ang) * 9;
      g.fillStyle = shardCols[si];
      g.beginPath();
      g.moveTo(sx, sy - 4);
      g.lineTo(sx + 2.8, sy);
      g.lineTo(sx, sy + 4);
      g.lineTo(sx - 2.8, sy);
      g.closePath();
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(Math.round(sx - 0.5), Math.round(sy - 1), 1, 2);
    }
    g.restore();
  }

  // Secret/Region Mini-Boss Pixel Crown Aura (non-pinnacle bosses)
  if (e.type === 'boss') {
    const crownSpr = getCachedSprite(`boss_crown_${accentCol}`, 30, 18, (pc) => {
      const gold = makeRamp('#f2c14e');
      pc.shadedPoly([[3, 15], [5, 5], [10, 10], [15, 2], [20, 10], [25, 5], [27, 15]], gold);
      pc.px(15, 9, accentCol);
      pc.px(9, 11, '#ffffff');
      pc.px(21, 11, '#ffffff');
      pc.autoOutline('#090b14');
    });
    blitSprite(g, crownSpr, x, y - targetH - 2 + Math.sin(t * 4) * 1.8, 0.52, false, 0.5, 1.0);
  }

  // Corrupted / Elemental Affix Sparkle
  const hasCursed = (e.mods || []).some((m: string) => ENEMY_MODIFIERS[m]?.corrupted);
  if (hasCursed) {
    g.save();
    g.fillStyle = '#ff4d79';
    const sx = x + Math.cos(t * 6) * (w * 0.65);
    const sy = y - h * 0.72 + Math.sin(t * 6) * 4;
    g.fillRect(Math.round(sx), Math.round(sy), 2, 2);
    g.restore();
  }
}
