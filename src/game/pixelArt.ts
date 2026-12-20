/* eslint-disable @typescript-eslint/no-explicit-any */
/* ============================================================================
   TERRARIA / CALAMITY-GRADE PIXEL-ART HERO, WEAPON, NPC & MINION RENDERER
   Inspired by IMG_1477 & IMG_1478: 48x56 crisp pixel-art characters blitted at
   0.5 world scale (4x pixel density!) with 5-tone hue-shifted color ramps,
   Bayer dithering, crisp 1px #090b14 outlines, animated walk/wing cycles,
   full gear/class/race/hair/detail/back customization, and Beam-Blade-grade
   held pixel weapons!
   ============================================================================ */
import { RACES, normalizeAppearance, type RaceId, type HeroAppearance } from './racesAndAppearance';
import { PixelCanvas, makeRamp, getCachedSprite, blitSprite } from './pixelSpriteEngine';
import { drawDetailedEnemyArt } from './pixelEnemySprites';
import { drawCisternEnemy as drawCisternEnemyArt } from './cisternEnemySprites';
import { drawPinnacleBossArt, drawPinnacleBossPreview as drawPinnacleBossPreviewArt } from './pixelBossSprites';
import { drawIsoPlayer } from './isoRenderer';

export const drawDetailedEnemy = drawDetailedEnemyArt;
export const drawCisternEnemy = drawCisternEnemyArt;
export const drawPinnacleBoss = drawPinnacleBossArt;
export const drawPinnacleBossPreview = drawPinnacleBossPreviewArt;

function rarColors(it: any, fallbackBase = '#5d6685', fallbackTrim = '#f2c14e'): { base: string; trim: string; glow: string } {
  if (!it) return { base: fallbackBase, trim: fallbackTrim, glow: fallbackTrim };
  // Exotic & Unique bespoke palettes matching inventory pixelItemIcons.ts!
  if (it.u === 'yamato') return { base: '#e2e8f0', trim: '#f2c14e', glow: '#38bdf8' };
  if (it.u === 'glass') return { base: '#9e2438', trim: '#ff9aa8', glow: '#ffe066' };
  if (it.u === 'lensplate') return { base: '#2d4c7a', trim: '#7fe0ff', glow: '#d9a8ff' };
  if (it.u === 'last') return { base: '#b83244', trim: '#ffe066', glow: '#ffffff' };
  if (it.u === 'prism_chorus_crown') return { base: '#f2c14e', trim: '#7fe0ff', glow: '#f0abfc' };
  if (it.u === 'saltmask') return { base: '#e8eef6', trim: '#9be0ff', glow: '#7fe0ff' };
  if (it.u === 'cinder') return { base: '#7d2820', trim: '#ffe066', glow: '#ff7a3d' };
  if (it.u === 'tallowboots') return { base: '#e6be7a', trim: '#ff7a3d', glow: '#ffe066' };
  if (it.u === 'rustgreaves') return { base: '#7a442d', trim: '#ffe066', glow: '#ff9a47' };
  if (it.u === 'sky') return { base: '#6ec4eb', trim: '#eef0f7', glow: '#7fe0ff' };
  if (it.u === 'inkgrips') return { base: '#1f1b33', trim: '#c98aff', glow: '#e056fd' };
  if (it.u === 'viper') return { base: '#54d17a', trim: '#3a415c', glow: '#d9ff8f' };
  if (it.u === 'shatter') return { base: '#38bdf8', trim: '#7fa8ff', glow: '#ffffff' };
  if (it.u === 'wave') return { base: '#38bdf8', trim: '#f2c14e', glow: '#e0f2fe' };
  if (it.u === 'tomb') return { base: '#4f5670', trim: '#9aa3bf', glow: '#7fe0ff' };
  if (it.u === 'world') return { base: '#5c3d2e', trim: '#f2c14e', glow: '#ff7a3d' };
  if (it.u === 'lensblade') return { base: '#7fe0ff', trim: '#ffe066', glow: '#ffffff' };
  if (it.u === 'cisterncleaver') return { base: '#9be0ff', trim: '#ff9a47', glow: '#ffffff' };
  if (it.u === 'harborneedle') return { base: '#f8fafc', trim: '#ffe066', glow: '#7fe0ff' };
  if (it.u === 'abyssal_sovereign_blade') return { base: '#0ea5e9', trim: '#f2c14e', glow: '#e0f2fe' };
  if (it.u === 'split') return { base: '#c48a54', trim: '#ffe066', glow: '#54d17a' };
  if (it.u === 'plague') return { base: '#4f8f5b', trim: '#8ee05a', glow: '#d9ff8f' };
  if (it.u === 'siege') return { base: '#59627d', trim: '#f2c14e', glow: '#ff9a47' };
  if (it.u === 'wickbow') return { base: '#ff7a3d', trim: '#ffe066', glow: '#ff5d6c' };
  if (it.u === 'spark') return { base: '#7c5c3e', trim: '#ffe066', glow: '#7fe0ff' };
  if (it.u === 'pyre') return { base: '#5e3328', trim: '#ffe066', glow: '#ff7a3d' };
  if (it.u === 'spine') return { base: '#3c4570', trim: '#7fe0ff', glow: '#d9a8ff' };
  if (it.u === 'archivequill') return { base: '#4c1d95', trim: '#ffe066', glow: '#e056fd' };
  if (it.u === 'sunreaver') return { base: '#ff5e1a', trim: '#f2c14e', glow: '#fff6a8' };
  if (it.u === 'eclipsefeather') return { base: '#7fe0ff', trim: '#c084fc', glow: '#ffe066' };
  if (it.u === 'unmaking') return { base: '#3c2654', trim: '#7fe0ff', glow: '#e056fd' };
  if (it.u === 'tempusfang') return { base: '#ffe066', trim: '#7fe0ff', glow: '#ffffff' };
  if (it.u === 'floodgate_breacher_gunblade') return { base: '#38bdf8', trim: '#f2c14e', glow: '#7dd3fc' };
  if (it.u === 'u_pistolblade_duelist') return { base: '#f8fafc', trim: '#f2c14e', glow: '#7fe0ff' };
  if (it.u === 'u_rifleblade_rail') return { base: '#7fe0ff', trim: '#e056fd', glow: '#ffe066' };
  if (it.u === 'u_shotgunblade_1h') return { base: '#ff7a3d', trim: '#f2c14e', glow: '#fef08a' };
  if (it.u === 'u_gunblade_salvo') return { base: '#fb7185', trim: '#ffe066', glow: '#ff9a47' };
  if (it.u === 'u_gunblade_stormbreaker') return { base: '#a5f3fc', trim: '#f2c14e', glow: '#e0f2fe' };
  if (it.u === 'u_gunblade_hellfire') return { base: '#ff5924', trim: '#fbbf24', glow: '#fef08a' };
  // 14 Spellblade Unique palettes
  if (it.u === 'sb_whisper_spark') return { base: '#e0f2fe', trim: '#facc15', glow: '#38bdf8' };
  if (it.u === 'sb_ember_stiletto') return { base: '#ff7a3d', trim: '#fbbf24', glow: '#fef08a' };
  if (it.u === 'sb_chronofang') return { base: '#5eead4', trim: '#fde047', glow: '#e0f2fe' };
  if (it.u === 'sb_grimoire_oath') return { base: '#c084fc', trim: '#fbbf24', glow: '#f472b6' };
  if (it.u === 'sb_frost_codex') return { base: '#bae6fd', trim: '#e2e8f0', glow: '#7fe0ff' };
  if (it.u === 'sb_archivist_folio') return { base: '#fde68a', trim: '#f59e0b', glow: '#c084fc' };
  if (it.u === 'sb_solstice_glaive') return { base: '#fb923c', trim: '#fef08a', glow: '#38bdf8' };
  if (it.u === 'sb_tempest_astrolabe') return { base: '#67e8f9', trim: '#facc15', glow: '#e0f2fe' };
  if (it.u === 'sb_celestial_horizon') return { base: '#a855f7', trim: '#e0f2fe', glow: '#f0abfc' };
  if (it.u === 'sb_singularity_maul') return { base: '#312e81', trim: '#e056fd', glow: '#7fe0ff' };
  if (it.u === 'sb_volcanic_reactor') return { base: '#7f1d1d', trim: '#ff5233', glow: '#fde047' };
  if (it.u === 'sb_cistern_monolith') return { base: '#0f293a', trim: '#d97706', glow: '#38bdf8' };
  if (it.u === 'sb_aether_sigil') return { base: '#7fe0ff', trim: '#e056fd', glow: '#ffffff' };
  if (it.u === 'sb_runemantle') return { base: '#312e81', trim: '#fbbf24', glow: '#7fe0ff' };
  if (it.rar === 5) return { base: '#ff5cd6', trim: '#ffd166', glow: '#ff9ef0' };
  if (it.rar === 4) return { base: '#d46a28', trim: '#ffe066', glow: '#ffb35c' };
  if (it.rar === 3) return { base: '#b89632', trim: '#fff2b0', glow: '#ffe57a' };
  if (it.rar === 2) return { base: '#3d63b8', trim: '#7fe0ff', glow: '#8cb8ff' };
  if (it.rar === 1) return { base: '#2e8750', trim: '#a8f288', glow: '#6de395' };
  return { base: '#6e799c', trim: '#cfd6eb', glow: '#aeb7d4' };
}

function getArmorArchetype(arm: any, cls: string): 'plate' | 'ev' | 'es' | 'ar_ev' | 'ar_es' | 'ev_es' {
  const b = String(arm?.base || '');
  if (b.startsWith('es_')) return 'es';
  if (b.startsWith('ev_')) return 'ev';
  if (b.startsWith('hy_ar_ev')) return 'ar_ev';
  if (b.startsWith('hy_ar_es')) return 'ar_es';
  if (b.startsWith('hy_ev_es')) return 'ev_es';
  if (b === 'armor') return 'plate';
  if (cls === 'mage') return 'es';
  if (cls === 'ranger' || cls === 'thief') return 'ev';
  if (cls === 'summoner') return 'ev_es';
  if (cls === 'spellblade') return 'ar_es';
  return 'plate';
}

function getHelmArchetype(helm: any): 'greathelm' | 'hood' | 'circlet' | 'crown' | 'mask' | 'none' {
  if (!helm) return 'none';
  const b = String(helm.base || '');
  if (b === 'ev_hood') return 'hood';
  if (b === 'es_circlet') return 'circlet';
  if (b === 'hy_ar_es_helm' || helm.u === 'last' || helm.u === 'prism_chorus_crown') return 'crown';
  if (b === 'hy_ev_es_helm' || helm.u === 'saltmask') return 'mask';
  return 'greathelm';
}

function drawBackLayer(pc: PixelCanvas, backStyle: string, cloakHex: string, trimHex: string, cx: number, frame: number) {
  if (backStyle === 'none') return;
  const cloak = makeRamp(cloakHex);
  const trim = makeRamp(trimHex);
  const sway = frame === 1 ? -2 : frame === 3 ? 2 : 0;
  const dy = 4;

  if (backStyle === 'wings_feathered') {
    const flap = frame === 1 ? -3 : frame === 3 ? 3 : 0;
    const wRamp = makeRamp('#edf4ff');
    // Multi-layered angelic feathered pixel wings (Terraria Solar/Angel Wings inspired!)
    pc.shadedPoly(
      [
        [cx - 3, 24 + dy],
        [cx - 20, 10 + dy + flap],
        [cx - 21, 22 + dy + flap],
        [cx - 17, 32 + dy + flap],
        [cx - 11, 37 + dy + flap * 0.5],
        [cx - 3, 33 + dy]
      ],
      wRamp
    );
    pc.line(cx - 5, 24 + dy, cx - 19, 14 + dy + flap, trim.light, 1);
    pc.line(cx - 6, 28 + dy, cx - 17, 24 + dy + flap, '#cbd5e1', 1);
    pc.line(cx - 6, 31 + dy, cx - 14, 33 + dy + flap, '#cbd5e1', 1);
  } else if (backStyle === 'wings_shadow') {
    const flap = frame === 1 ? -3 : frame === 3 ? 3 : 0;
    const sRamp = makeRamp('#31174d');
    const edge = makeRamp('#e056fd');
    pc.shadedPoly(
      [
        [cx - 3, 24 + dy],
        [cx - 21, 9 + dy + flap],
        [cx - 18, 20 + dy + flap],
        [cx - 22, 29 + dy + flap],
        [cx - 13, 31 + dy + flap],
        [cx - 11, 38 + dy + flap * 0.5],
        [cx - 3, 33 + dy]
      ],
      sRamp
    );
    pc.line(cx - 4, 24 + dy, cx - 20, 10 + dy + flap, edge.light, 1);
    pc.line(cx - 6, 27 + dy, cx - 20, 28 + dy + flap, edge.mid, 1);
  } else if (backStyle === 'scarf') {
    pc.shadedPoly(
      [
        [cx - 4, 21 + dy],
        [cx - 16 + sway, 24 + dy],
        [cx - 19 + sway, 31 + dy],
        [cx - 11 + sway, 32 + dy],
        [cx - 5, 26 + dy]
      ],
      cloak
    );
    pc.line(cx - 16 + sway, 29 + dy, cx - 12 + sway, 30 + dy, trim.light, 1);
  } else if (backStyle === 'pack') {
    const leather = makeRamp('#7d4f2f');
    pc.shadedRect(cx - 11, 22 + dy, 8, 13, leather);
    pc.shadedRect(cx - 11, 20 + dy, 8, 3, cloak); // bedroll
    pc.rect(cx - 9, 27 + dy, 4, 2, trim.light); // brass buckle
  } else if (backStyle === 'tattered') {
    pc.shadedPoly(
      [
        [cx - 4, 22 + dy],
        [cx - 14 + sway, 46 + dy],
        [cx - 10 + sway, 42 + dy],
        [cx - 7 + sway, 48 + dy],
        [cx - 3, 42 + dy]
      ],
      cloak
    );
  } else {
    // Classic flowing hero cloak
    pc.shadedPoly(
      [
        [cx - 4, 22 + dy],
        [cx - 14 + sway, 46 + dy],
        [cx - 4 + sway, 47 + dy],
        [cx - 1, 38 + dy]
      ],
      cloak
    );
    pc.line(cx - 13 + sway, 45 + dy, cx - 4 + sway, 46 + dy, trim.light, 1);
  }
}

function drawHairAndDetails(
  pc: PixelCanvas,
  app: HeroAppearance,
  raceId: RaceId,
  cx: number,
  hy: number
) {
  const hair = makeRamp(app.hairColor);
  const trim = makeRamp(app.trimColor || '#f2c14e');
  const race = RACES[raceId] || RACES.human;

  // Hairstyles (all 20 distinct styles anchored cleanly to full skull crown hy - 6..hy - 2)
  const hs = app.hairStyle;
  if (hs === 'shaved') {
    // Close-cropped buzzcut fade covering top & back of cranium
    pc.ditherRect(cx - 4, hy - 6, 8, 2, hair.dark, hair.mid, 0.45);
    pc.ditherRect(cx - 6, hy - 4, 11, 2, hair.dark, hair.mid, 0.35);
    pc.ditherRect(cx - 6, hy - 2, 4, 3, hair.deep, hair.dark, 0.4);
  } else if (hs === 'spiky') {
    pc.shadedPoly(
      [
        [cx - 6, hy + 3],
        [cx - 8, hy + 1],
        [cx - 6, hy - 2],
        [cx - 8, hy - 7],
        [cx - 4, hy - 6],
        [cx, hy - 11],
        [cx + 3, hy - 6],
        [cx + 7, hy - 8],
        [cx + 6, hy - 2],
        [cx + 2, hy - 2],
        [cx - 3, hy - 1]
      ],
      hair
    );
    pc.px(cx, hy - 10, hair.glint);
    pc.px(cx + 6, hy - 7, hair.light);
  } else if (hs === 'flamelocks') {
    const ember = makeRamp('#ff6b2b');
    pc.shadedPoly(
      [
        [cx - 6, hy + 3],
        [cx - 8, hy],
        [cx - 6, hy - 3],
        [cx - 8, hy - 8],
        [cx - 4, hy - 6],
        [cx - 1, hy - 12],
        [cx + 3, hy - 6],
        [cx + 6, hy - 9],
        [cx + 6, hy - 2],
        [cx + 1, hy - 2],
        [cx - 3, hy - 1]
      ],
      hair
    );
    // Glowing ember tips crowning the flame spikes
    pc.shadedPoly([[cx - 7, hy - 6], [cx - 8, hy - 9], [cx - 4, hy - 7]], ember);
    pc.shadedPoly([[cx - 3, hy - 7], [cx - 1, hy - 12], [cx + 2, hy - 7]], ember);
    pc.shadedPoly([[cx + 3, hy - 6], [cx + 6, hy - 10], [cx + 6, hy - 5]], ember);
    pc.px(cx - 1, hy - 11, '#ffe866');
    pc.px(cx + 5, hy - 9, '#ffe866');
  } else if (hs === 'long') {
    pc.shadedPoly(
      [
        [cx - 11, hy + 11],
        [cx - 9, hy - 1],
        [cx - 7, hy - 5],
        [cx - 2, hy - 7],
        [cx + 4, hy - 6],
        [cx + 6, hy - 2],
        [cx + 2, hy - 2],
        [cx - 3, hy - 1],
        [cx - 6, hy + 13]
      ],
      hair
    );
    pc.line(cx - 5, hy - 3, cx - 8, hy + 8, hair.light, 1);
  } else if (hs === 'wildmane') {
    pc.shadedPoly(
      [
        [cx - 11, hy + 11],
        [cx - 12, hy + 2],
        [cx - 9, hy - 2],
        [cx - 10, hy - 7],
        [cx - 5, hy - 6],
        [cx - 1, hy - 9],
        [cx + 3, hy - 7],
        [cx + 7, hy - 4],
        [cx + 5, hy - 2],
        [cx - 2, hy - 1],
        [cx - 5, hy + 13]
      ],
      hair
    );
    pc.line(cx - 7, hy - 4, cx - 9, hy + 6, hair.light, 1);
  } else if (hs === 'ponytail') {
    pc.shadedPoly(
      [
        [cx - 6, hy + 2],
        [cx - 7, hy - 4],
        [cx - 3, hy - 7],
        [cx + 3, hy - 6],
        [cx + 6, hy - 2],
        [cx + 1, hy - 2],
        [cx - 3, hy - 1]
      ],
      hair
    );
    pc.shadedPoly([[cx - 7, hy - 2], [cx - 13, hy + 2], [cx - 11, hy + 10], [cx - 7, hy + 5]], hair);
    pc.rect(cx - 7, hy - 2, 2, 2, trim.light);
  } else if (hs === 'twintails') {
    pc.shadedPoly(
      [
        [cx - 6, hy + 2],
        [cx - 7, hy - 4],
        [cx - 3, hy - 7],
        [cx + 3, hy - 6],
        [cx + 6, hy - 2],
        [cx + 1, hy - 2],
        [cx - 3, hy - 1]
      ],
      hair
    );
    // Back-left twin tail
    pc.shadedPoly([[cx - 7, hy - 3], [cx - 13, hy + 1], [cx - 11, hy + 9], [cx - 7, hy + 5]], hair);
    pc.rect(cx - 7, hy - 2, 2, 2, trim.light);
    // Side/temple twin tail tucked cleanly behind the cheek
    pc.shadedPoly([[cx - 3, hy - 1], [cx - 6, hy + 8], [cx - 2, hy + 10], [cx - 1, hy + 2]], hair);
    pc.rect(cx - 3, hy - 1, 2, 2, trim.light);
  } else if (hs === 'mohawk') {
    pc.ditherRect(cx - 5, hy - 3, 4, 3, hair.deep, hair.dark, 0.35);
    pc.shadedPoly(
      [
        [cx - 7, hy + 2],
        [cx - 8, hy - 6],
        [cx - 4, hy - 11],
        [cx + 2, hy - 11],
        [cx + 5, hy - 7],
        [cx + 5, hy - 3],
        [cx - 2, hy - 3],
        [cx - 4, hy + 2]
      ],
      hair
    );
    pc.hline(cx - 3, hy - 10, 4, hair.light);
  } else if (hs === 'crest') {
    pc.shadedPoly(
      [
        [cx - 7, hy + 2],
        [cx - 8, hy - 6],
        [cx - 2, hy - 10],
        [cx + 4, hy - 7],
        [cx + 6, hy - 3],
        [cx + 2, hy - 2],
        [cx - 3, hy - 1],
        [cx - 4, hy + 2]
      ],
      hair
    );
    pc.line(cx - 6, hy - 6, cx + 2, hy - 7, hair.light, 1);
  } else if (hs === 'hood' || hs === 'cultist') {
    const cR = makeRamp(app.cloakColor);
    const peakY = hs === 'cultist' ? hy - 10 : hy - 8;
    // Draped cowl framing the open face so eyes & facial details remain 100% visible
    pc.shadedPoly(
      [
        [cx - 8, hy + 5],
        [cx - 8, hy - 6],
        [cx, peakY],
        [cx + 7, hy - 4],
        [cx + 6, hy - 2],
        [cx + 1, hy - 2],
        [cx - 2, hy + 1],
        [cx - 3, hy + 5]
      ],
      cR
    );
    if (hs === 'cultist') {
      pc.line(cx + 6, hy - 3, cx, peakY + 1, trim.light, 1);
      pc.px(cx + 2, hy - 4, '#7fe0ff');
    } else {
      pc.line(cx + 5, hy - 2, cx - 2, hy + 1, cR.deep, 1);
    }
  } else if (hs === 'ronin') {
    // Nape hair under the wide conical woven Ronin straw hat
    pc.shadedPoly([[cx - 7, hy], [cx - 3, hy], [cx - 4, hy + 6], [cx - 8, hy + 5]], hair);
    const hat = makeRamp('#b89254');
    pc.shadedPoly([[cx - 14, hy - 2], [cx, hy - 10], [cx + 14, hy - 2], [cx + 12, hy], [cx - 12, hy]], hat);
    pc.hline(cx - 8, hy - 3, 16, trim.mid);
  } else if (hs === 'samurai') {
    pc.shadedPoly(
      [
        [cx - 6, hy + 2],
        [cx - 6, hy - 5],
        [cx, hy - 7],
        [cx + 5, hy - 5],
        [cx + 5, hy - 2],
        [cx - 2, hy - 2],
        [cx - 4, hy + 2]
      ],
      hair
    );
    pc.shadedPoly([[cx - 1, hy - 7], [cx - 3, hy - 11], [cx - 8, hy - 9], [cx - 7, hy - 6]], hair);
    pc.hline(cx - 3, hy - 7, 3, trim.light);
  } else if (hs === 'valkyrie') {
    pc.shadedPoly(
      [
        [cx - 9, hy + 8],
        [cx - 7, hy - 5],
        [cx, hy - 7],
        [cx + 5, hy - 5],
        [cx + 5, hy - 2],
        [cx - 2, hy - 2],
        [cx - 5, hy + 9]
      ],
      hair
    );
    // Twin Valkyrie brow wings sweeping backward from temples
    pc.shadedPoly([[cx + 1, hy - 5], [cx + 5, hy - 10], [cx + 5, hy - 4]], makeRamp('#eef4ff'));
    pc.shadedPoly([[cx - 3, hy - 3], [cx - 12, hy - 9], [cx - 9, hy - 2]], makeRamp('#eef4ff'));
    pc.rect(cx - 4, hy - 4, 2, 2, trim.light);
  } else if (hs === 'bandana_wrap') {
    pc.shadedPoly(
      [
        [cx - 7, hy + 4],
        [cx - 6, hy - 5],
        [cx, hy - 7],
        [cx + 5, hy - 5],
        [cx + 5, hy - 2],
        [cx - 3, hy - 1],
        [cx - 5, hy + 4]
      ],
      hair
    );
    pc.shadedRect(cx - 6, hy - 5, 12, 3, trim);
    pc.line(cx - 6, hy - 4, cx - 12, hy, trim.mid, 1);
    pc.line(cx - 6, hy - 3, cx - 10, hy + 2, trim.dark, 1);
  } else if (hs === 'crowned') {
    pc.shadedPoly(
      [
        [cx - 9, hy + 8],
        [cx - 7, hy - 4],
        [cx - 2, hy - 7],
        [cx + 4, hy - 6],
        [cx + 5, hy - 2],
        [cx - 2, hy - 2],
        [cx - 5, hy + 9]
      ],
      hair
    );
    pc.shadedPoly(
      [
        [cx - 5, hy - 4],
        [cx - 5, hy - 9],
        [cx - 2, hy - 6],
        [cx, hy - 10],
        [cx + 2, hy - 6],
        [cx + 5, hy - 9],
        [cx + 5, hy - 4]
      ],
      makeRamp('#f2c14e')
    );
    pc.px(cx, hy - 6, '#7fe0ff');
  } else if (hs === 'dreads') {
    pc.shadedPoly(
      [
        [cx - 7, hy - 3],
        [cx - 3, hy - 7],
        [cx + 3, hy - 6],
        [cx + 5, hy - 2],
        [cx - 3, hy - 1]
      ],
      hair
    );
    // Distinct segmented 2px-wide locs
    pc.shadedRect(cx - 10, hy - 2, 2, 11, hair);
    pc.shadedRect(cx - 7, hy - 2, 2, 12, hair);
    pc.shadedRect(cx - 4, hy - 1, 2, 11, hair);
    pc.shadedRect(cx - 2, hy - 1, 2, 7, hair);
    pc.px(cx - 9, hy + 3, hair.light);
    pc.px(cx - 6, hy + 5, hair.light);
    pc.px(cx - 3, hy + 4, hair.light);
  } else if (hs === 'braided') {
    pc.shadedPoly(
      [
        [cx - 6, hy + 1],
        [cx - 7, hy - 4],
        [cx - 3, hy - 7],
        [cx + 3, hy - 6],
        [cx + 5, hy - 2],
        [cx - 3, hy - 1]
      ],
      hair
    );
    // Thick woven back braid with golden clasps
    pc.shadedRect(cx - 8, hy, 3, 11, hair);
    pc.px(cx - 7, hy + 2, hair.light);
    pc.px(cx - 6, hy + 4, hair.dark);
    pc.px(cx - 7, hy + 6, hair.light);
    pc.px(cx - 6, hy + 8, hair.dark);
    pc.hline(cx - 8, hy, 3, trim.light);
    pc.hline(cx - 8, hy + 10, 3, trim.light);
  } else if (hs === 'swept') {
    pc.shadedPoly(
      [
        [cx - 9, hy + 5],
        [cx - 12, hy - 1],
        [cx - 8, hy - 3],
        [cx - 11, hy - 6],
        [cx - 4, hy - 7],
        [cx + 3, hy - 6],
        [cx + 7, hy - 3],
        [cx + 2, hy - 2],
        [cx - 4, hy - 1]
      ],
      hair
    );
    pc.line(cx - 9, hy - 4, cx + 2, hy - 5, hair.light, 1);
  } else {
    // bob
    pc.shadedPoly(
      [
        [cx - 8, hy + 5],
        [cx - 7, hy - 4],
        [cx - 3, hy - 7],
        [cx + 3, hy - 6],
        [cx + 6, hy - 2],
        [cx - 1, hy - 2],
        [cx - 3, hy + 5]
      ],
      hair
    );
    pc.hline(cx - 2, hy - 5, 5, hair.light);
  }

  // Racial Horns, Crowns, Fins & Prestige Halos (drawn after hair so they are never hidden by full crowns!)
  if (race.traits.horns === 'curved') {
    const hR = makeRamp('#3b2028');
    pc.line(cx - 4, hy - 3, cx - 9, hy - 9, hR.mid, 2);
    pc.px(cx - 10, hy - 10, '#ff7a3d');
    pc.line(cx + 3, hy - 3, cx + 8, hy - 9, hR.mid, 2);
    pc.px(cx + 9, hy - 10, '#ff7a3d');
  } else if (race.traits.horns === 'frost') {
    const fR = makeRamp('#7fe0ff');
    pc.line(cx - 4, hy - 3, cx - 8, hy - 10, fR.light, 2);
    pc.line(cx + 3, hy - 3, cx + 8, hy - 10, fR.light, 2);
    pc.px(cx - 8, hy - 11, '#ffffff');
    pc.px(cx + 8, hy - 11, '#ffffff');
  } else if (race.traits.horns === 'solar') {
    const sR = makeRamp('#ff6b3d');
    pc.line(cx - 4, hy - 3, cx - 9, hy - 11, sR.light, 2);
    pc.line(cx + 3, hy - 3, cx + 8, hy - 11, sR.light, 2);
    pc.px(cx - 9, hy - 12, '#ffe066');
    pc.px(cx + 8, hy - 12, '#ffe066');
    pc.px(cx, hy - 11, '#ffe066');
  } else if (race.traits.horns === 'prism') {
    const pR = makeRamp('#67e8f9');
    pc.shadedPoly([[cx - 5, hy - 4], [cx - 3, hy - 11], [cx - 1, hy - 4]], pR);
    pc.shadedPoly([[cx - 1, hy - 5], [cx + 1, hy - 13], [cx + 3, hy - 5]], pR);
    pc.shadedPoly([[cx + 3, hy - 4], [cx + 6, hy - 10], [cx + 7, hy - 4]], pR);
    pc.px(cx + 1, hy - 13, '#ffffff');
  } else if (race.traits.horns === 'halo') {
    const gCol = race.traits.auraColor || '#fde047';
    pc.hline(cx - 6, hy - 11, 13, gCol);
    pc.px(cx - 7, hy - 10, gCol);
    pc.px(cx + 7, hy - 10, gCol);
    pc.px(cx, hy - 12, '#ffffff');
  } else if (race.traits.horns === 'hollow') {
    const vR = makeRamp('#c084fc');
    pc.line(cx - 5, hy - 3, cx - 9, hy - 10, vR.mid, 2);
    pc.line(cx + 4, hy - 3, cx + 8, hy - 10, vR.mid, 2);
    pc.circle(cx, hy - 11, 2, '#e9d5ff');
  } else if (race.traits.horns === 'ears_cat') {
    const eR = makeRamp(app.hairColor);
    pc.shadedPoly([[cx - 6, hy - 3], [cx - 7, hy - 9], [cx - 2, hy - 5]], eR);
    pc.shadedPoly([[cx + 2, hy - 5], [cx + 6, hy - 9], [cx + 6, hy - 3]], eR);
    pc.px(cx - 5, hy - 6, '#f472b6');
    pc.px(cx + 5, hy - 6, '#f472b6');
  } else if (race.traits.horns === 'fins') {
    const fR = makeRamp('#38bdf8');
    pc.shadedPoly([[cx - 6, hy - 1], [cx - 11, hy - 4], [cx - 9, hy + 2], [cx - 6, hy + 2]], fR);
    pc.shadedPoly([[cx - 2, hy - 5], [cx - 1, hy - 10], [cx + 3, hy - 5]], fR);
  } else if (race.traits.horns === 'cap') {
    const mR = makeRamp('#84cc16');
    pc.shadedPoly([[cx - 9, hy - 3], [cx - 5, hy - 10], [cx + 5, hy - 10], [cx + 9, hy - 3]], mR);
    pc.px(cx - 4, hy - 7, '#ecfccb');
    pc.px(cx + 3, hy - 8, '#ecfccb');
    pc.px(cx + 5, hy - 5, '#ecfccb');
  }

  // Face Details (all 18 details!)
  const det = app.detail;
  if (det === 'beard') {
    pc.shadedPoly([[cx - 2, hy + 4], [cx + 6, hy + 3], [cx + 5, hy + 8], [cx - 1, hy + 8]], hair);
  } else if (det === 'scar') {
    pc.line(cx + 1, hy - 1, cx + 4, hy + 4, '#a63848', 1);
  } else if (det === 'warpaint' || det === 'astral_tats') {
    const wc = det === 'astral_tats' ? '#7fe0ff' : trim.light;
    pc.hline(cx, hy + 2, 5, wc);
    pc.px(cx + 2, hy - 1, wc);
  } else if (det === 'circlet') {
    pc.hline(cx - 5, hy - 2, 11, '#f2c14e');
    pc.px(cx + 2, hy - 2, '#7fe0ff');
  } else if (det === 'eyepatch') {
    pc.line(cx - 4, hy - 1, cx + 5, hy + 1, '#181c28', 1);
    pc.rect(cx + 1, hy, 3, 2, '#090b14');
  } else if (det === 'monocle') {
    pc.circle(cx + 3, hy + 1, 2, '#ffe066');
    pc.px(cx + 3, hy + 1, '#7fe0ff');
  } else if (det === 'mask') {
    pc.shadedRect(cx - 3, hy + 2, 9, 4, makeRamp('#222036'));
  } else if (det === 'goggles') {
    pc.rect(cx - 4, hy - 3, 10, 3, '#6e4c2e');
    pc.rect(cx - 1, hy - 3, 3, 3, '#7fe0ff');
    pc.rect(cx + 3, hy - 3, 3, 3, '#ffe066');
  } else if (det === 'halo') {
    pc.hline(cx - 5, hy - 10, 11, '#ffe866');
    pc.hline(cx - 3, hy - 11, 7, '#ffffff');
  } else if (det === 'visor') {
    pc.hline(cx, hy, 6, '#7fe0ff');
    pc.px(cx + 4, hy, '#ffffff');
  } else if (det === 'oni_mask') {
    pc.shadedRect(cx - 2, hy + 2, 8, 5, makeRamp('#b8293b'));
    pc.px(cx + 1, hy + 4, '#ffffff');
    pc.px(cx + 4, hy + 4, '#ffffff');
  } else if (det === 'plague_beak') {
    pc.shadedPoly([[cx + 3, hy + 1], [cx + 11, hy + 4], [cx + 3, hy + 5]], makeRamp('#d9cfbe'));
  } else if (det === 'horns_mini') {
    pc.line(cx - 3, hy - 5, cx - 5, hy - 9, '#f2c14e', 1);
    pc.line(cx + 3, hy - 5, cx + 5, hy - 9, '#f2c14e', 1);
  } else if (det === 'eye_flame') {
    pc.line(cx + 2, hy, cx - 3, hy - 4, '#ff7a3d', 1);
    pc.px(cx + 2, hy, '#ffe866');
  } else if (det === 'runes') {
    pc.px(cx, hy + 2, '#7fe0ff');
    pc.px(cx + 4, hy + 2, '#c084fc');
  } else if (det === 'fangs') {
    pc.px(cx + 2, hy + 4, '#ffffff');
    pc.px(cx + 4, hy + 4, '#ffffff');
  }
}

function buildHeroBodySprite(
  raceId: RaceId,
  cls: string,
  app: HeroAppearance,
  gear: any,
  frame: number,
  isAir: boolean,
  isSpectral: boolean
): HTMLCanvasElement {
  const arm = gear?.armor;
  const helm = gear?.helm && !app.hideHelm ? gear.helm : null;
  const grv = gear?.greaves;
  const bts = gear?.boots;
  const blt = gear?.belt;
  const armArch = getArmorArchetype(arm, cls);
  const helmArch = getHelmArchetype(helm);

  const armC = isSpectral
    ? { base: '#58b7cc', trim: '#e0b3ff', glow: '#c2fbff' }
    : arm
      ? rarColors(arm, app.cloakColor, app.trimColor || '#f2c14e')
      : {
          base: app.cloakColor,
          trim:
            app.trimColor ||
            (cls === 'melee'
              ? '#f2c14e'
              : cls === 'ranger'
                ? '#a8f288'
                : cls === 'summoner'
                  ? '#9bf2ea'
                  : cls === 'thief'
                    ? '#f472b6'
                    : '#7fe0ff'),
          glow: '#ffe066'
        };
  if (app.trimColor && !isSpectral) armC.trim = app.trimColor;

  const helmC = helm ? rarColors(helm, armC.base, armC.trim) : armC;
  const grvC = grv ? rarColors(grv, '#414a66', armC.trim) : { base: '#3d4663', trim: armC.trim, glow: armC.trim };
  const btsC = bts ? rarColors(bts, '#5c3d29', armC.trim) : { base: '#543827', trim: '#8a6244', glow: '#c48a54' };
  const beltBase = String(blt?.base || '');

  const key = [
    'hero_v4',
    raceId,
    cls,
    app.skin,
    app.hairStyle,
    app.hairColor,
    app.eyeColor,
    app.cloakColor,
    app.detail,
    app.backStyle || 'cloak',
    app.trimColor || '',
    armArch,
    String(arm?.base || ''),
    String(arm?.u || ''),
    armC.base,
    armC.trim,
    helmArch,
    String(helm?.base || ''),
    String(helm?.u || ''),
    helmC.base,
    grvC.base,
    btsC.base,
    beltBase,
    frame,
    isAir ? 1 : 0,
    isSpectral ? 1 : 0
  ].join('|');

  return getCachedSprite(key, 50, 60, (pc) => {
    const cx = 25;
    const dy = 4;
    const race = RACES[raceId] || RACES.human;
    const skin = makeRamp(isSpectral ? '#9eeef8' : app.skin);
    const armR = makeRamp(armC.base);
    const trimR = makeRamp(armC.trim);
    const grvR = makeRamp(grvC.base);
    const btsR = makeRamp(btsC.base);

    const statureDy = race.traits.stature === 'tall' ? -2 : race.traits.stature === 'stout' ? 2 : 0;
    const bob = frame === 1 || frame === 3 ? -1 : 0;
    const legA = isAir ? -3 : frame === 1 ? 3 : frame === 3 ? -3 : 0;
    const legB = isAir ? 3 : -legA;

    // 1. Back Layer (Wings / Cape / Scarf / Pack)
    drawBackLayer(pc, app.backStyle || 'cloak', app.cloakColor, armC.trim, cx, frame);

    // 2. Legs, Greaves & Boots (Terraria IMG_1477 crisp armored legs!)
    const legTop = 37 + dy + statureDy;
    // Back leg
    pc.shadedRect(cx - 5 + legB, legTop, 5, 10, grvR);
    pc.shadedRect(cx - 5 + legB, 46 + dy, 6, 6, btsR);
    pc.hline(cx - 5 + legB, 51 + dy, 7, btsR.deep);
    // Front leg
    pc.shadedRect(cx + 1 + legA, legTop, 5, 10, grvR);
    pc.shadedRect(cx + 1 + legA, 46 + dy, 7, 6, btsR);
    pc.px(cx + 6 + legA, 48 + dy, trimR.light); // boot spur/buckle
    pc.hline(cx + 1 + legA, 51 + dy, 7, btsR.deep);

    // 3. Torso / Armor Archetype Silhouette (Matches equipped item base & unique identity!)
    const torsoY = 23 + dy + bob + statureDy;
    const armU = String(arm?.u || '');
    if (armU === 'lensplate') {
      // Prismatic Lensplate: faceted sapphire cuirass + refracting crystal pauldrons + rainbow chest prism
      pc.shadedPoly([[cx - 8, torsoY], [cx + 8, torsoY], [cx + 6, torsoY + 14], [cx - 6, torsoY + 14]], armR);
      pc.shadedPoly([[cx - 11, torsoY - 1], [cx - 6, torsoY + 1], [cx - 7, torsoY + 5], [cx - 11, torsoY + 3]], makeRamp('#7fe0ff'));
      pc.shadedPoly([[cx + 11, torsoY - 1], [cx + 6, torsoY + 1], [cx + 7, torsoY + 5], [cx + 11, torsoY + 3]], makeRamp('#d9a8ff'));
      pc.shadedPoly([[cx, torsoY + 2], [cx + 4, torsoY + 6], [cx, torsoY + 10], [cx - 4, torsoY + 6]], makeRamp('#7fe0ff'));
      pc.sparkle(cx, torsoY + 6, '#ffffff', '#d9a8ff');
    } else if (armU === 'glass') {
      // Glass Oath: faceted crimson crystal chestplate + spiky glass shoulder mantle
      pc.shadedPoly([[cx - 8, torsoY], [cx + 8, torsoY], [cx + 5, torsoY + 14], [cx - 5, torsoY + 14]], armR);
      pc.shadedPoly([[cx - 11, torsoY - 2], [cx - 6, torsoY + 3], [cx - 9, torsoY + 5]], makeRamp('#ff9aa8'));
      pc.shadedPoly([[cx + 11, torsoY - 2], [cx + 6, torsoY + 3], [cx + 9, torsoY + 5]], makeRamp('#ff9aa8'));
      pc.line(cx - 4, torsoY + 2, cx + 4, torsoY + 11, '#ffe066', 1);
      pc.sparkle(cx, torsoY + 5, '#ffffff', '#ffe066');
    } else if (armArch === 'es') {
      // Flowing Arcane Vestment Robe skirt + high collar + glowing rune chest sigil
      pc.shadedPoly([[cx - 6, torsoY], [cx + 6, torsoY], [cx + 9, 46 + dy], [cx - 9, 46 + dy]], armR);
      pc.shadedRect(cx - 2, torsoY + 1, 4, 21, trimR);
      pc.shadedPoly([[cx - 9, torsoY - 3], [cx - 4, torsoY + 3], [cx + 4, torsoY + 3], [cx + 9, torsoY - 3]], armR);
      pc.sparkle(cx, torsoY + 6, '#ffffff', '#7fe0ff');
    } else if (armArch === 'ev_es') {
      // Occult Shroud / Duskweave Mantle (high hooded mantle + layered silk coat tails + rune sash)
      pc.shadedPoly([[cx - 8, torsoY], [cx + 8, torsoY], [cx + 6, torsoY + 14], [cx - 6, torsoY + 14]], armR);
      pc.shadedPoly([[cx - 9, torsoY - 1], [cx + 9, torsoY - 1], [cx + 7, torsoY + 5], [cx - 7, torsoY + 5]], trimR);
      pc.shadedPoly([[cx - 7, torsoY + 13], [cx - 10, 45 + dy], [cx - 2, 44 + dy], [cx - 1, torsoY + 13]], armR);
      pc.shadedPoly([[cx + 1, torsoY + 13], [cx + 9, 45 + dy], [cx + 6, torsoY + 13]], armR);
      pc.sparkle(cx, torsoY + 7, '#ffffff', '#c98aff');
    } else if (armArch === 'ev') {
      // Sleek Evasion Ranger/Thief Jerkin, cross-bandolier & split coat tails
      pc.shadedPoly([[cx - 7, torsoY], [cx + 7, torsoY], [cx + 6, torsoY + 14], [cx - 6, torsoY + 14]], armR);
      pc.shadedPoly([[cx - 7, torsoY + 12], [cx - 9, 44 + dy], [cx - 3, 42 + dy], [cx - 2, torsoY + 13]], armR);
      pc.shadedPoly([[cx + 3, torsoY + 13], [cx + 8, 42 + dy], [cx + 6, torsoY + 12]], armR);
      // Diagonal leather/gold bandolier strap
      pc.line(cx - 5, torsoY + 1, cx + 5, torsoY + 12, '#c48a54', 2);
      pc.px(cx, torsoY + 6, trimR.glint);
    } else if (armArch === 'ar_ev') {
      // Brigandine / Scale Duelist Coat: asymmetric steel pauldron + armored scales + sash
      pc.shadedPoly([[cx - 8, torsoY], [cx + 8, torsoY], [cx + 6, torsoY + 14], [cx - 6, torsoY + 14]], armR);
      pc.shadedEllipse(cx - 8, torsoY + 2, 5, 4, trimR);
      pc.hline(cx - 5, torsoY + 4, 10, trimR.light);
      pc.hline(cx - 5, torsoY + 8, 10, trimR.mid);
      pc.shadedPoly([[cx + 2, torsoY + 12], [cx + 8, 43 + dy], [cx + 3, 43 + dy], [cx, torsoY + 13]], trimR);
    } else {
      // Heavy Forged Plate / Saintplate Cuirass with sculpted pauldrons & tassets!
      pc.shadedPoly([[cx - 8, torsoY], [cx + 8, torsoY], [cx + 6, torsoY + 14], [cx - 6, torsoY + 14]], armR);
      pc.shadedRect(cx - 4, torsoY + 2, 8, 6, makeRamp(armC.base));
      pc.vline(cx, torsoY + 2, 10, trimR.light);
      pc.hline(cx - 6, torsoY + 1, 12, trimR.glint);
      // Horned/Layered Pauldrons
      pc.shadedEllipse(cx - 8, torsoY + 2, 5, 4, armR);
      pc.shadedEllipse(cx + 8, torsoY + 2, 5, 4, armR);
      pc.px(cx - 10, torsoY, trimR.glint);
      pc.px(cx + 10, torsoY, trimR.glint);
      if (armArch === 'ar_es') {
        // Templar saintplate tabard emblem
        pc.shadedRect(cx - 3, torsoY + 12, 6, 9, makeRamp('#273a78'));
        pc.px(cx, torsoY + 15, '#7fe0ff');
      }
    }

    // 4. Class Belt & Glowing Buckle at Waist!
    const beltY = torsoY + 12;
    const beltCol =
      beltBase === 'belt_vanguard'
        ? '#f2c14e'
        : beltBase === 'belt_stalker'
          ? '#54d17a'
          : beltBase === 'belt_arcanist'
            ? '#7fe0ff'
            : beltBase === 'belt_shepherd'
              ? '#c98aff'
              : beltBase === 'belt_cutthroat'
                ? '#f472b6'
                : trimR.mid;
    pc.hline(cx - 6, beltY, 13, '#33221a');
    pc.hline(cx - 6, beltY + 1, 13, '#5c3d28');
    pc.rect(cx - 2, beltY - 1, 5, 4, beltCol);
    pc.px(cx, beltY, '#ffffff');

    // 5. Head, Expressive Face, Racial Features, Hair OR Terraria Greathelm!
    const hy = 15 + dy + bob + statureDy;
    pc.shadedEllipse(cx, hy, 6, 6, skin);
    // Pointed Sylvan/Ashborn/Gloomkin ear
    if (race.traits.ears === 'pointed') {
      pc.line(cx - 5, hy, cx - 9, hy - 2, skin.mid, 2);
      pc.px(cx - 9, hy - 2, skin.light);
    }
    // Crisp Eyes (facing right)
    pc.rect(cx + 1, hy - 1, 2, 3, '#ffffff');
    pc.rect(cx + 2, hy, 2, 2, app.eyeColor);
    if (race.traits.eyeGlow) pc.px(cx + 2, hy, '#ffffff');
    // Subtle nose / brow shade
    pc.px(cx + 5, hy + 1, skin.dark);

    if (helmArch !== 'none') {
      const hR = makeRamp(helmC.base);
      const hT = makeRamp(helmC.trim);
      if (helmArch === 'greathelm') {
        // Terraria Paladin/Dragon-inspired Horned/Plumed Greathelm!
        pc.shadedPoly([[cx - 7, hy + 4], [cx - 7, hy - 6], [cx, hy - 8], [cx + 7, hy - 6], [cx + 7, hy + 4], [cx + 3, hy + 6], [cx - 5, hy + 6]], hR);
        // Sweeping Crest Plume / Horns
        pc.shadedPoly([[cx - 2, hy - 7], [cx - 9, hy - 12], [cx - 6, hy - 5]], hT);
        pc.shadedPoly([[cx + 1, hy - 7], [cx + 7, hy - 11], [cx + 5, hy - 5]], hT);
        // Dark visor slit + glowing eye glint
        pc.rect(cx - 1, hy - 1, 7, 3, '#090b14');
        pc.rect(cx + 1, hy, 4, 1, helmC.glow);
      } else if (helmArch === 'hood') {
        pc.shadedPoly([[cx - 8, hy + 5], [cx - 7, hy - 7], [cx + 3, hy - 8], [cx + 7, hy - 4], [cx + 5, hy - 1], [cx - 3, hy + 1], [cx - 5, hy + 5]], hR);
        pc.hline(cx - 6, hy - 6, 10, hT.light);
        pc.rect(cx + 1, hy, 3, 2, helmC.glow);
      } else if (helmArch === 'circlet') {
        drawHairAndDetails(pc, app, raceId, cx, hy);
        pc.hline(cx - 6, hy - 4, 12, hT.light);
        pc.shadedPoly([[cx, hy - 9], [cx + 3, hy - 5], [cx, hy - 2], [cx - 3, hy - 5]], makeRamp('#7fe0ff'));
        pc.px(cx, hy - 6, '#ffffff');
      } else if (helmArch === 'crown') {
        pc.shadedRect(cx - 6, hy - 6, 13, 10, hR);
        pc.shadedPoly([[cx - 6, hy - 6], [cx - 5, hy - 11], [cx - 1, hy - 7], [cx + 1, hy - 12], [cx + 4, hy - 7], [cx + 6, hy - 11], [cx + 7, hy - 6]], hT);
        pc.rect(cx, hy - 1, 6, 2, '#090b14');
        pc.rect(cx + 2, hy - 1, 3, 1, '#ffe866');
      } else if (helmArch === 'mask') {
        drawHairAndDetails(pc, app, raceId, cx, hy);
        pc.shadedRect(cx - 4, hy - 2, 10, 7, hR);
        pc.rect(cx + 1, hy, 4, 2, '#7fe0ff');
      }
    } else {
      drawHairAndDetails(pc, app, raceId, cx, hy);
    }

    // 6. Front Arm / Gauntlet
    const glvC = gear?.gloves ? rarColors(gear.gloves, armC.base, armC.trim) : armC;
    const glvR = makeRamp(glvC.base);
    pc.shadedRect(cx - 1, torsoY + 3, 5, 8, armR);
    pc.shadedRect(cx + 1, torsoY + 8, 5, 4, glvR);

    pc.applyPixelBevel(0.18);
    pc.autoOutline('#090b14');
  });
}

/**
 * Generates crisp Beam-Blade / Sapphirun-inspired held pixel weapons (36x36)
 * oriented along +X so they rotate smoothly to aimAngle + swing arc!
 */
function buildHeldWeaponSprite(it: any, cls: string, gunForm = false, bowDrawStage = 0): HTMLCanvasElement {
  const base = String(
    it?.base ||
      (cls === 'ranger'
        ? 'shortbow'
        : cls === 'mage'
          ? 'wand'
          : cls === 'summoner'
            ? 'sceptre_bone'
            : cls === 'thief'
              ? 'dagger'
              : cls === 'gunblade'
                ? 'pistolblade'
                : cls === 'spellblade'
                  ? 'wandblade'
                  : 'sword')
  );
  const col = rarColors(it, '#9aa8cc', '#f2c14e');
  const drawTag = base.includes('bow') && !base.includes('crossbow') ? `_d${bowDrawStage}` : '';
  const key = `hwep_${base}_${it?.u || ''}_${gunForm ? 'gun' : 'bld'}${drawTag}_${col.base}_${col.trim}`;

  return getCachedSprite(key, 44, 32, (pc) => {
    const blade = makeRamp(col.base);
    const trim = makeRamp(col.trim);
    const glow = makeRamp(col.glow);
    const wood = makeRamp('#7d4f2f');
    const barrel = makeRamp(it?.u === 'floodgate_breacher_gunblade' ? '#0e7490' : it?.u === 'u_rifleblade_rail' ? '#312e81' : '#334155');
    const cy = 16;

    if (it?.u === 'yamato' || base === 'katana') {
      // EXOTIC YAMATO / KATANA: Sleek long curved blade, indigo-obsidian spine, gilded oval tsuba & blue/white diamond-braided tsuka!
      const isY = it?.u === 'yamato';
      const tsuka = makeRamp(isY ? '#38bdf8' : '#1e3a8a');
      // Braided tsuka hilt
      for (let i = 0; i < 8; i++) {
        pc.px(4 + i, cy + 1, i % 2 === 0 ? tsuka.light : '#f8fafc');
        pc.px(4 + i, cy, i % 2 === 0 ? '#f8fafc' : tsuka.dark);
      }
      pc.px(3, cy, trim.glint); // kashira cap
      // Ornate gilded oval tsuba guard
      pc.shadedRect(12, cy - 4, 2, 9, trim);
      pc.px(13, cy, '#ffffff');
      // Gently sweeping curved single-edged blade (mune spine + gleaming razor ha edge)
      for (let i = 0; i < 28; i++) {
        const bx = 14 + i;
        const curveY = Math.round(cy - (i * i) / 210);
        pc.px(bx, curveY - 1, isY ? '#334155' : blade.dark);
        pc.px(bx, curveY, blade.light);
        pc.px(bx, curveY + 1, isY ? '#e0f7ff' : '#ffffff');
        if (isY && i % 4 === 2) pc.px(bx, curveY + 2, '#7fe0ff');
      }
      // Razor tip glint & dimensional star spark
      pc.px(42, cy - 4, '#ffffff');
      if (isY) {
        pc.sparkle(38, cy - 3, '#ffffff', '#7fe0ff');
        pc.sparkle(25, cy - 1, '#e0f7ff', '#38bdf8');
      }
    } else if (base === 'pistolblade' || base === 'rifleblade' || base === 'shotgunblade') {
      const isPistol = base === 'pistolblade';
      const isShotgun = base === 'shotgunblade';
      const coreCol = gunForm ? '#fef08a' : glow.light;
      const coreOuter = gunForm ? '#ff7a3d' : glow.mid;

      // Revolver / Rifle / Shotgun grip & brass receiver
      pc.shadedPoly([[3, cy + 7], [7, cy + 1], [11, cy + 2], [7, cy + 8]], wood);
      pc.shadedRect(8, cy - 3, isPistol ? 9 : 12, isShotgun ? 8 : 6, trim);
      // Glowing revolving chamber cylinder (blazes golden-amber when chambered in Gun Form!)
      pc.circle(isPistol ? 12 : 14, cy + (isShotgun ? 1 : 0), isShotgun ? 3.2 : 2.6, coreOuter);
      pc.circle(isPistol ? 12 : 14, cy + (isShotgun ? 1 : 0), 1.4, coreCol);

      if (gunForm) {
        // GUN FORM: Heavy extended barrel locked forward + folded bayonet + primed muzzle glow!
        const bLen = isPistol ? 22 : isShotgun ? 24 : 28;
        const bH = isShotgun ? 6 : isPistol ? 3 : 4;
        pc.shadedRect(14, cy - Math.ceil(bH / 2) - 1, bLen, bH, barrel);
        pc.hline(15, cy - 1, bLen - 2, coreCol);
        // Folded under-barrel blade fin
        pc.shadedPoly([[16, cy + 2], [14 + bLen - 4, cy + 2], [14 + bLen - 8, cy + 6], [16, cy + 5]], blade);
        // Blazing chambered muzzle flare
        pc.circle(14 + bLen, cy - 1, isShotgun ? 3.5 : 2.5, coreCol);
        pc.sparkle(14 + bLen + 1, cy - 1, '#ffffff', coreOuter);
      } else {
        // BLADE FORM: Sleek extended gun-bayonet blade + upper barrel spine
        const blLen = isPistol ? 36 : isShotgun ? 39 : 42;
        const bTop = isShotgun ? 4 : 3;
        pc.shadedRect(14, cy - bTop - 1, isPistol ? 12 : 18, isShotgun ? 4 : 3, barrel);
        pc.shadedPoly(
          [
            [15, cy - 1],
            [blLen - 5, cy - (isShotgun ? 3 : 2)],
            [blLen, cy + 1],
            [blLen - 6, cy + (isShotgun ? 6 : 4)],
            [15, cy + (isShotgun ? 5 : 3)]
          ],
          blade
        );
        pc.hline(16, cy + 1, blLen - 20, '#ffffff');
        pc.sparkle(blLen - 5, cy + 1, '#ffffff', glow.light);
      }
    } else if (base === 'wandblade') {
      // Shortsword + Wand: rune-spiral wand grip + crystal-cored glowing shortsword blade
      pc.shadedRect(4, cy - 1, 9, 3, makeRamp('#4c1d95'));
      pc.px(4, cy, glow.glint);
      pc.shadedRect(12, cy - 4, 2, 9, trim);
      pc.shadedPoly([[14, cy - 2], [35, cy - 1], [39, cy], [35, cy + 2], [14, cy + 2]], blade);
      pc.hline(15, cy, 20, glow.glint);
      pc.sparkle(37, cy, '#ffffff', glow.light);
    } else if (base === 'tomeblade') {
      // Longsword + Tome: runed longsword with chained floating open grimoire beside crossguard
      pc.shadedRect(3, cy - 1, 10, 3, trim);
      pc.shadedRect(12, cy - 5, 2, 11, trim);
      pc.shadedPoly([[14, cy - 3], [38, cy - 2], [42, cy], [38, cy + 2], [14, cy + 3]], blade);
      pc.hline(15, cy, 23, glow.light);
      // Floating open tome above hilt
      pc.shadedRect(15, cy - 11, 8, 6, makeRamp('#3b1d6a'));
      pc.shadedRect(16, cy - 10, 6, 4, makeRamp('#f8fafc'));
      pc.px(19, cy - 8, glow.glint);
      pc.sparkle(40, cy, '#ffffff', glow.light);
    } else if (base === 'staffblade') {
      // Greatsword + Staff: astrolabe staff-haft & floating orb cradle erupting into a giant crystal greatsword
      pc.shadedRect(2, cy - 1, 12, 3, wood);
      pc.circle(15, cy, 4.4, trim.mid);
      pc.circle(15, cy, 2.5, glow.light);
      pc.px(14, cy - 1, '#ffffff');
      pc.shadedPoly([[18, cy - 4], [38, cy - 3], [43, cy], [38, cy + 3], [18, cy + 4]], blade);
      pc.hline(19, cy, 20, '#ffffff');
      pc.sparkle(41, cy, '#ffffff', glow.glint);
    } else if (base === 'catalyst_maul') {
      // Greathammer + Arcane Catalyst: split heavy maul cheeks caging a glowing levitating arcane core
      pc.shadedRect(2, cy - 1, 24, 3, wood);
      pc.shadedRect(24, cy - 10, 14, 6, blade);
      pc.shadedRect(24, cy + 5, 14, 6, blade);
      pc.vline(25, cy - 9, 19, trim.mid);
      pc.vline(36, cy - 9, 19, trim.mid);
      pc.circle(31, cy, 4.2, glow.mid);
      pc.circle(31, cy, 2.2, '#ffffff');
      pc.sparkle(31, cy, '#ffffff', glow.glint);
    } else if (base.includes('crossbow')) {
      // Mechanical Crossbow / Repeater / Arbalest
      pc.shadedRect(6, cy - 2, 24, 5, wood);
      pc.shadedPoly([[22, 4], [30, 8], [32, cy], [30, 24], [22, 28], [26, cy]], blade);
      pc.vline(23, 5, 22, '#e2e8f0');
      pc.hline(14, cy, 24, trim.glint);
      pc.shadedPoly([[34, cy - 3], [41, cy], [34, cy + 3]], glow);
      if (base.includes('repeater') || it?.u === 'clockwork_barrage' || it?.u === 'skycleaver_ballista') {
        pc.shadedRect(14, cy - 6, 8, 5, trim);
      }
    } else if (base.includes('bow')) {
      // Ornate Recurve / Heavy Bow with flexing limbs & animated pulled string + nocked glowing arrow!
      const flex = bowDrawStage; // 0 = rest, 1..3 = drawn back
      const limbRamp = base === 'heavybow' || it?.u ? blade : wood;
      const tipX = 16 - flex;
      const midFlexX = 25 - Math.round(flex * 0.5);
      const strPullX = 16 - flex * 3;
      const arrowTailX = 12 - flex * 3;
      const arrowHeadX = 33 - flex * 2;
      pc.shadedPoly(
        [
          [tipX, 3 + flex],
          [midFlexX, 9],
          [29, cy],
          [midFlexX, 23],
          [tipX, 29 - flex],
          [20, 22],
          [23, cy],
          [20, 10]
        ],
        limbRamp
      );
      pc.px(tipX + 1, 5 + flex, trim.glint);
      pc.px(tipX + 1, 27 - flex, trim.glint);
      // Flexing bowstring vertex pulled toward draw hand
      pc.line(tipX, 4 + flex, strPullX, cy, '#eef4ff', 1);
      pc.line(strPullX, cy, tipX, 28 - flex, '#eef4ff', 1);
      // Nocked arrow shaft & glowing arrowhead
      pc.hline(arrowTailX, cy, arrowHeadX - arrowTailX + 4, trim.light);
      pc.shadedPoly([[arrowHeadX, cy - 3], [arrowHeadX + 8, cy], [arrowHeadX, cy + 3]], glow);
      if (flex >= 2 || it?.u) {
        pc.sparkle(arrowHeadX + 4, cy, '#ffffff', glow.light);
      }
    } else if (base.startsWith('sceptre_') || base === 'staff' || base === 'wand') {
      // Runic Staff / Wand / Summoner Sceptre with glowing floating crystal head!
      const len = base === 'wand' ? 22 : 30;
      pc.shadedRect(6, cy - 1, len - 6, 3, base.includes('bone') ? makeRamp('#d9d2c0') : it?.u ? blade : wood);
      pc.shadedRect(len - 4, cy - 3, 4, 7, trim);
      pc.shadedPoly([[len + 4, cy - 7], [len + 11, cy], [len + 4, cy + 7], [len - 2, cy]], glow);
      pc.sparkle(len + 4, cy - 1, '#ffffff', glow.light);
    } else if (base === 'hammer') {
      // Colossal Runed Warhammer
      pc.shadedRect(6, cy - 1, 24, 3, wood);
      pc.shadedRect(26, cy - 9, 13, 18, blade);
      pc.shadedRect(30, cy - 9, 4, 18, trim);
      pc.circle(32, cy, 3, glow.light);
      if (it?.u === 'world') pc.sparkle(32, cy, '#ffffff', '#ff7a3d');
    } else if (base === 'scimitar' || base === 'cutlass') {
      // Sweeping Curved Pirate/Thief Scimitar
      pc.shadedRect(5, cy - 1, 7, 3, wood);
      pc.shadedRect(11, cy - 5, 3, 10, trim);
      pc.shadedPoly([[14, cy - 2], [26, cy - 5], [38, cy - 9], [40, cy - 4], [28, cy + 2], [14, cy + 2]], blade);
      pc.line(16, cy - 2, 38, cy - 7, '#ffffff', 1);
    } else if (base === 'dagger' || base === 'stiletto' || base === 'kris' || base === 'kukri' || it?.u === 'harborneedle') {
      // Venom-Gleaming Assassin Dagger / Wavy Kris / Needle
      pc.shadedRect(6, cy - 1, 6, 3, wood);
      pc.shadedRect(11, cy - 4, 2, 8, trim);
      if (base === 'kris' || it?.u === 'nightshade_kris') {
        pc.shadedPoly([[13, cy - 2], [19, cy - 4], [24, cy - 1], [31, cy - 4], [35, cy], [30, cy + 3], [23, cy + 1], [13, cy + 2]], glow);
      } else if (base === 'kukri' || it?.u === 'gravecarver_kukri') {
        pc.shadedPoly([[13, cy - 2], [24, cy - 5], [35, cy - 2], [32, cy + 3], [22, cy + 1], [13, cy + 2]], blade);
      } else {
        pc.shadedPoly([[13, cy - 2], [28, cy - 3], [35, cy], [28, cy + 2], [13, cy + 2]], blade);
      }
      pc.line(15, cy - 1, 32, cy - 1, '#ffffff', 1);
    } else {
      // Glowing Greatsword / Longsword / Sword matching unique silhouette & serrations!
      const isGreat = base === 'greatsword';
      const isSerrated =
        it?.u === 'viper' ||
        it?.u === 'shatter' ||
        it?.u === 'tomb' ||
        it?.u === 'sunreaver' ||
        it?.u === 'cisterncleaver' ||
        it?.u === 'abyssal_sovereign_blade' ||
        (it?.rar || 0) >= 3;
      const blLen = isGreat ? 42 : base === 'shortsword' ? 31 : 37;
      const bw = isGreat ? 5 : 3;
      pc.circle(5, cy, 2.5, trim.light);
      pc.shadedRect(7, cy - 1, 7, 3, wood);
      pc.shadedPoly([[12, cy - 7], [16, cy - 4], [16, cy + 4], [12, cy + 7], [14, cy]], trim);
      pc.shadedPoly([[16, cy - bw], [blLen - 5, cy - bw], [blLen, cy], [blLen - 5, cy + bw], [16, cy + bw]], blade);
      if (isSerrated) {
        for (let sx = 20; sx < blLen - 8; sx += 5) {
          pc.px(sx, cy - bw - 1, glow.glint);
          if (isGreat) pc.px(sx + 2, cy + bw + 1, blade.dark);
        }
      }
      // Glowing energy fuller down blade center!
      pc.hline(17, cy, blLen - 20, glow.glint);
      pc.hline(17, cy - 1, blLen - 22, '#ffffff');
      pc.sparkle(blLen - 7, cy, '#ffffff', glow.light);
      if (it?.u === 'lensblade') {
        // Prismatic rainbow core gems down the blade!
        pc.px(21, cy, '#ff5d6c');
        pc.px(25, cy, '#ffe066');
        pc.px(29, cy, '#54d17a');
        pc.px(33, cy, '#c084fc');
      }
    }

    pc.applyPixelBevel(0.18);
    pc.autoOutline('#090b14');
  });
}

function buildOffhandSprite(off: any): HTMLCanvasElement | null {
  if (!off) return null;
  const base = String(off.base || '');
  const col = rarColors(off, '#6b7aa3', '#f2c14e');
  const key = `hoff_${base}_${off.u || ''}_${col.base}_${col.trim}`;

  return getCachedSprite(key, 24, 28, (pc) => {
    const r = makeRamp(col.base);
    const t = makeRamp(col.trim);
    const gl = makeRamp(col.glow);
    if (base === 'shield') {
      pc.shadedPoly([[4, 4], [20, 4], [20, 15], [12, 24], [4, 15]], r);
      pc.vline(12, 6, 16, t.light);
      pc.hline(6, 12, 12, t.light);
      pc.circle(12, 12, 2.5, gl.glint);
    } else if (base === 'buckler' || base.startsWith('buckler_')) {
      const uid = String(off.u || '');
      if (uid === 'mirror_targe') {
        // Octagonal frost-glass mirror targe
        const mr = makeRamp('#38bdf8');
        const mt = makeRamp('#bdefff');
        pc.shadedPoly([[7, 5], [17, 5], [21, 9], [21, 19], [17, 23], [7, 23], [3, 19], [3, 9]], mt);
        pc.shadedPoly([[8, 7], [16, 7], [19, 10], [19, 18], [16, 21], [8, 21], [5, 18], [5, 10]], mr);
        pc.line(7, 18, 17, 8, '#ffffff', 2);
        pc.sparkle(12, 14, '#ffffff', '#bdefff');
      } else if (uid === 'wardens_riposte') {
        // Spiked crimson-and-gold Warden targe
        const wr = makeRamp('#991b1b');
        const wt = makeRamp('#f2c14e');
        pc.line(12, 3, 12, 25, '#ffe066', 1);
        pc.line(2, 14, 22, 14, '#ffe066', 1);
        pc.line(5, 7, 19, 21, '#f2c14e', 1);
        pc.line(19, 7, 5, 21, '#f2c14e', 1);
        pc.shadedEllipse(12, 14, 7.6, 7.6, wt);
        pc.shadedEllipse(12, 14, 5.6, 5.6, wr);
        pc.vline(12, 9, 10, '#ffe066');
        pc.hline(8, 14, 8, '#ffe066');
        pc.px(12, 14, '#ffffff');
      } else if (uid === 'quicksilver_parrier') {
        // Winged liquid-mercury parrier
        const qr = makeRamp('#7fe0ff');
        const qt = makeRamp('#e2e8f0');
        pc.shadedPoly([[16, 5], [22, 3], [20, 11]], makeRamp('#9be0ff'));
        pc.shadedPoly([[8, 23], [2, 25], [4, 17]], makeRamp('#38bdf8'));
        pc.shadedEllipse(12, 14, 7.5, 7.5, qt);
        pc.shadedEllipse(12, 14, 5.5, 5.5, qr);
        pc.line(8, 12, 16, 9, '#ffffff', 1);
        pc.shadedEllipse(12, 14, 2.2, 2.2, makeRamp('#ffffff'));
      } else if (uid === 'sunglass_rondache') {
        // Sunburst solar glass rondache
        const sr = makeRamp('#fb7185');
        const st = makeRamp('#f59e0b');
        for (let a = 0; a < 8; a++) {
          const ang = (Math.PI * 2 * a) / 8;
          pc.line(12, 14, Math.round(12 + Math.cos(ang) * 10), Math.round(14 + Math.sin(ang) * 10), '#ffe066', 1);
        }
        pc.shadedEllipse(12, 14, 7.5, 7.5, st);
        pc.shadedEllipse(12, 14, 5.6, 5.6, sr);
        pc.shadedEllipse(12, 14, 3.2, 3.2, makeRamp('#fef08a'));
        pc.sparkle(12, 14, '#ffffff', '#ffe066');
      } else if (base === 'buckler_spiked') {
        pc.line(12, 3, 12, 25, '#e2e8f0', 1);
        pc.line(2, 14, 22, 14, '#e2e8f0', 1);
        pc.line(5, 7, 19, 21, t.light, 1);
        pc.line(19, 7, 5, 21, t.light, 1);
        pc.shadedEllipse(12, 14, 7.4, 7.4, t);
        pc.shadedEllipse(12, 14, 5.4, 5.4, r);
        pc.shadedEllipse(12, 14, 2.4, 2.4, gl);
        pc.px(12, 14, '#ffffff');
      } else if (base === 'buckler_runed') {
        const arc = makeRamp('#a855f7');
        pc.shadedEllipse(12, 14, 8, 8, makeRamp('#67e8f9'));
        pc.shadedEllipse(12, 14, 6, 6, r);
        pc.line(8, 14, 12, 10, '#e9d5ff', 1);
        pc.line(12, 10, 16, 14, '#e9d5ff', 1);
        pc.line(16, 14, 12, 18, '#c084fc', 1);
        pc.line(12, 18, 8, 14, '#c084fc', 1);
        pc.shadedEllipse(12, 14, 2.4, 2.4, arc);
        pc.px(12, 14, '#ffffff');
      } else if (base === 'buckler_gilded') {
        const gd = makeRamp('#f2c14e');
        pc.shadedEllipse(12, 14, 8.2, 8.2, gd);
        pc.shadedEllipse(12, 14, 6.2, 6.2, r);
        pc.line(7, 9, 17, 19, '#ffe066', 1);
        pc.line(17, 9, 7, 19, '#ffe066', 1);
        pc.shadedEllipse(12, 14, 2.8, 2.8, gd);
        pc.px(12, 14, '#ffffff');
      } else {
        // Iron Buckler with riveted iron crossbands
        pc.shadedEllipse(12, 14, 7.8, 7.8, t);
        pc.shadedEllipse(12, 14, 6, 6, r);
        pc.hline(6, 14, 12, t.dark);
        pc.vline(12, 8, 12, t.dark);
        pc.shadedEllipse(12, 14, 2.4, 2.4, gl);
        pc.px(12, 14, '#ffffff');
      }
    } else if (base === 'focus') {
      // Floating glowing Grimoire
      pc.shadedRect(5, 5, 14, 18, r);
      pc.vline(7, 5, 18, t.light);
      pc.shadedPoly([[13, 9], [16, 14], [13, 19], [10, 14]], gl);
      pc.px(13, 13, '#ffffff');
    } else if (base.startsWith('ball_')) {
      // Floating Summoner Essence Orb
      pc.shadedEllipse(12, 14, 7, 7, r);
      pc.shadedEllipse(12, 14, 4, 4, gl);
      pc.sparkle(10, 11, '#ffffff');
    } else if (base === 'quiver') {
      pc.shadedPoly([[7, 7], [17, 5], [15, 24], [8, 23]], makeRamp('#7d4f2f'));
      pc.hline(8, 12, 8, t.light);
      pc.vline(10, 2, 6, '#ffffff');
      pc.vline(13, 1, 6, '#ff5d6c');
      pc.vline(16, 2, 5, '#54d17a');
    } else if (base.startsWith('ammo_')) {
      // Brass/Incendiary/Aether Cartridge Bandolier & Shell Pouch
      const strap = makeRamp(base === 'ammo_void' ? '#312e81' : base === 'ammo_incendiary' ? '#7f1d1d' : '#5c3a21');
      const tip = makeRamp(base === 'ammo_void' ? '#c084fc' : base === 'ammo_incendiary' ? '#ff5d6c' : '#fef08a');
      pc.shadedPoly([[4, 21], [17, 6], [20, 9], [7, 24]], strap);
      pc.shadedRect(7, 15, 3, 5, t);
      pc.px(8, 14, tip.glint);
      pc.shadedRect(11, 11, 3, 5, t);
      pc.px(12, 10, tip.glint);
      pc.shadedRect(15, 7, 3, 5, t);
      pc.px(16, 6, tip.glint);
      pc.sparkle(16, 7, '#ffffff', tip.light);
    } else {
      // Offhand Dagger / Scimitar for dual-wielding Thief!
      pc.shadedPoly([[5, 21], [9, 17], [19, 5], [21, 7], [11, 19], [7, 23]], r);
      pc.line(11, 16, 19, 6, '#ffffff', 1);
    }
    pc.applyPixelBevel(0.18);
    pc.autoOutline('#090b14');
  });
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
  const raceId: RaceId = (hero.race && RACES[hero.race as RaceId] ? hero.race : 'human') as RaceId;
  const app: HeroAppearance = normalizeAppearance(hero.appearance, raceId);
  const isSpectral = !!P.spectral;
  const t = S?.t || 0;

  // Ground shadow
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.42)';
  g.beginPath();
  g.ellipse(x, y, 8.5, 2.6, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  if (isSpectral) {
    g.save();
    g.globalAlpha = 0.8;
    const sPulse = Math.sin(t * 6) * 2;
    const grad = g.createRadialGradient(x, y - 13, 2, x, y - 13, 19 + sPulse);
    grad.addColorStop(0, 'rgba(130, 245, 255, 0.55)');
    grad.addColorStop(0.6, 'rgba(182, 128, 255, 0.25)');
    grad.addColorStop(1, 'rgba(130, 245, 255, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y - 13, 19 + sPulse, 0, Math.PI * 2);
    g.fill();
  }

  // Optional player customization aura motes
  if (app.auraStyle && app.auraStyle !== 'none') {
    const aCol =
      app.auraStyle === 'embers'
        ? '#ff7a3d'
        : app.auraStyle === 'frost'
          ? '#7fe0ff'
          : app.auraStyle === 'arcane'
            ? '#c084fc'
            : app.auraStyle === 'shadow'
              ? '#7c3aed'
              : '#ffe066';
    g.save();
    g.fillStyle = aCol;
    for (let i = 0; i < 4; i++) {
      const ang = t * 2.8 + i * 1.57;
      const mx = x + Math.cos(ang) * 11;
      const my = y - 13 + Math.sin(ang * 1.3) * 8;
      g.fillRect(Math.round(mx), Math.round(my), 2, 2);
    }
    g.restore();
  }

  const moving = Math.abs(P.vx || 0) > 8;
  const frame = moving ? Math.floor((P.walkT || t * 8) * 1.15) & 3 : 0;
  const isAir = !P.onGround;
  const isRolling = (P.roll || 0) > 0;
  const downedRot = P.downed ? Math.PI * 0.45 * f : 0;

  if (isRolling) {
    // Dedicated tucked pixel-art somersault roll anchored at body CENTER (never windmills around feet!)
    const rollProg = Math.max(0, Math.min(1, 1 - (P.roll || 0) / 0.28));
    const spin = rollProg * Math.PI * 2 * f;
    const armC = isSpectral
      ? { base: '#58b7cc', trim: '#e0b3ff' }
      : gear?.armor
        ? rarColors(gear.armor, app.cloakColor, app.trimColor || '#f2c14e')
        : { base: app.cloakColor, trim: app.trimColor || '#f2c14e' };
    const cloakCol = isSpectral ? '#9eeef8' : app.cloakColor;
    const rollSpr = getCachedSprite(`hero_roll_v2_${armC.base}_${armC.trim}_${cloakCol}_${app.hairColor}`, 36, 36, (pc) => {
      const armR = makeRamp(armC.base);
      const cloakR = makeRamp(cloakCol);
      const trimR = makeRamp(armC.trim);
      const hairR = makeRamp(app.hairColor);
      // Tucked dynamic somersault silhouette: curled armored body + swirling cloak crescent
      pc.shadedEllipse(18, 18, 11, 11, cloakR);
      pc.shadedEllipse(19, 17, 9, 8, armR);
      // Sweeping cloak motion swoosh around the roll arc
      pc.shadedPoly([[7, 13], [14, 5], [25, 7], [17, 11], [11, 18]], cloakR);
      pc.line(9, 12, 22, 7, trimR.glint, 2);
      // Tucked head/helm + tucked boot silhouette
      pc.shadedEllipse(23, 14, 5, 5, hairR);
      pc.shadedRect(10, 20, 8, 6, makeRamp('#543827'));
      pc.px(25, 13, '#ffffff');
      pc.autoOutline('#090b14');
    });

    // Crisp fading motion-trail afterimages behind the rolling hero
    g.save();
    for (let ai = 2; ai >= 1; ai--) {
      g.globalAlpha = ai === 2 ? 0.18 : 0.34;
      blitSprite(g, rollSpr, x - f * ai * 6, y - 10, 0.5, f < 0, 0.5, 0.5, spin - f * ai * 0.65);
    }
    g.globalAlpha = 1;
    blitSprite(g, rollSpr, x, y - 10, 0.52, f < 0, 0.5, 0.5, spin);

    // Ground dash dust puffs kicking behind heels
    g.fillStyle = 'rgba(220,232,250,0.65)';
    const dustOff = Math.round(rollProg * 8);
    g.fillRect(Math.round(x - f * (8 + dustOff)), y - 3, 3, 2);
    g.fillRect(Math.round(x - f * (13 + dustOff * 0.6)), y - 5, 2, 2);
    g.restore();

    if (isSpectral) g.restore();
    return;
  }

  const bodySprite = buildHeroBodySprite(raceId, hero.cls || 'melee', app, gear, frame, isAir, isSpectral);

  // Offhand (Quiver/Orb/Book behind or beside hero)
  const offSpr = buildOffhandSprite(gear.off);
  const offIsFloating = gear.off && (gear.off.base === 'focus' || String(gear.off.base).startsWith('ball_'));

  if (offSpr && gear.off?.base === 'quiver') {
    blitSprite(g, offSpr, x - f * 5, y - 14, 0.46, f < 0, 0.5, 0.5);
  }

  // Draw crisp 48x56 hero body at 0.5 world scale (24x28 world units — exact Terraria detail!)
  blitSprite(
    g,
    bodySprite,
    x,
    P.downed ? y - 3 : y,
    0.5,
    f < 0,
    0.5,
    1.0,
    downedRot
  );

  if (!P.downed) {
    // Offhand Shield / Floating Grimoire / Essence Orb / Dual-Wield Offhand Blade
    if (offSpr && gear.off?.base !== 'quiver') {
      if (offIsFloating) {
        const floatY = y - 19 + Math.sin(t * 4.5) * 2.5;
        blitSprite(g, offSpr, x - f * 12, floatY, 0.48, f < 0, 0.5, 0.5);
      } else {
        blitSprite(g, offSpr, x + f * 6, y - 11, 0.48, f < 0, 0.5, 0.5);
      }
    }

    // Main-Hand Pixel Weapon oriented smoothly to aimAngle + multi-step combo swing arc / Bow Draw / Gun Form!
    const isGunForm = P.gunbladeMode === 'gun';
    const wepBase = String(gear.main?.base || '');
    const isRealBow = wepBase.includes('bow') && !wepBase.includes('crossbow');
    const bowRatio = isRealBow && (P.bowDrawT || 0) > 0 && (P.bowDrawMax || 0) > 0 ? Math.max(0, Math.min(1, P.bowDrawT / P.bowDrawMax)) : 0;
    const bowStage = isRealBow ? (bowRatio > 0.66 ? 3 : bowRatio > 0.32 ? 2 : bowRatio > 0.04 ? 1 : 0) : 0;
    const wepSpr = buildHeldWeaponSprite(gear.main, hero.cls || 'melee', isGunForm, bowStage);
    let aim = typeof P.aimAngle === 'number' ? P.aimAngle : f > 0 ? -0.15 : Math.PI + 0.15;
    let thrustShiftX = 0;
    let thrustShiftY = 0;
    const isYamato = gear.main?.u === 'yamato';
    if ((P.swing || 0) > 0) {
      const swingDur = Math.max(0.06, P.comboSwingDur || 0.18);
      if (isGunForm) {
        // Crisp muzzle kickback recoil when firing gun form!
        const rec = Math.min(1, P.swing / swingDur);
        aim -= 0.34 * rec * f;
      } else if (isRealBow) {
        // Subtle crisp bow release recoil upward after loosing the arrow
        const rel = Math.min(1, P.swing / swingDur);
        aim -= 0.14 * rel * f;
      } else {
        const swProg = 1 - Math.min(1, P.swing / swingDur);
        // Smooth ease-out curve for crisp, readable weapon follow-through
        const ease = 1 - Math.pow(1 - swProg, 2.4);
        const cStep = P.comboCurStep || 0;
        if (isYamato) {
          // 5-Step Yamato Iaijutsu Choreography (5 completely distinct animations!):
          // 0: Low hip quick-draw horizontal slash
          // 1: Steep low-to-high rising diagonal uppercut
          // 2: High-shoulder downward backhand cross-cut
          // 3: Deep forward horizontal piercing lunge-thrust (straight blade!)
          // 4: Judgment Cut End — blinding overhead arc into crisp hip-sheath click!
          const lunge = Math.sin(swProg * Math.PI);
          if (cStep === 0) {
            thrustShiftX = Math.cos(aim) * lunge * 5.8;
            thrustShiftY = Math.sin(aim) * lunge * 2.5 + 1.5 * (1 - ease);
            aim += (-1.55 + ease * 2.85) * f;
          } else if (cStep === 1) {
            thrustShiftX = Math.cos(aim) * lunge * 6.4;
            thrustShiftY = Math.sin(aim) * lunge * 4.0 - lunge * 4.2;
            aim += (1.78 - ease * 3.35) * f;
          } else if (cStep === 2) {
            thrustShiftX = Math.cos(aim) * lunge * 7.2;
            thrustShiftY = Math.sin(aim) * lunge * 4.6 + lunge * 2.4;
            aim += (-1.85 + ease * 3.15) * f;
          } else if (cStep === 3) {
            // Pure horizontal piercing thrust straight along aim line!
            const thrustCurve = swProg < 0.45 ? swProg / 0.45 : Math.max(0, 1 - (swProg - 0.45) / 0.55);
            thrustShiftX = Math.cos(aim) * thrustCurve * 13.5;
            thrustShiftY = Math.sin(aim) * thrustCurve * 11.0;
            aim += (-0.06 + ease * 0.12) * f;
          } else {
            // Step 5 (cStep === 4): Judgment Cut End — rapid draw arc snapped cleanly back to the hip sheath!
            const snap = swProg < 0.36 ? swProg / 0.36 : 1;
            const sheath = swProg < 0.36 ? 0 : (swProg - 0.36) / 0.64;
            thrustShiftX = Math.cos(aim) * (snap * 5.2 - sheath * 5.8);
            thrustShiftY = -snap * 3.0 + sheath * 3.4;
            aim += (-2.35 + snap * 4.35 - sheath * 1.4) * f;
          }
        } else if (cStep === 1) {
          // Step 2: Unmistakable reverse rising slash OR forward lunging pierce!
          if (wepBase === 'dagger' || wepBase === 'stiletto' || wepBase === 'kris' || wepBase === 'kukri' || gear.main?.u === 'harborneedle') {
            const jab = Math.sin(swProg * Math.PI);
            thrustShiftX = Math.cos(aim) * jab * 9.5;
            thrustShiftY = Math.sin(aim) * jab * 9.5;
            aim += (-0.18 + ease * 0.36) * f;
          } else {
            // Sweeping upward backhand crescent with forward shoulder shift!
            const lunge = Math.sin(swProg * Math.PI);
            thrustShiftX = Math.cos(aim) * lunge * 5.2;
            thrustShiftY = Math.sin(aim) * lunge * 4.2 - lunge * 1.5;
            aim += (1.55 - ease * 3.05) * f;
          }
        } else if (cStep === 2) {
          // Step 3: Choreographed Heavy Overhead Finisher Slam (brief windup -> explosive cleave!)
          const windup = swProg < 0.22 ? swProg / 0.22 : 1;
          const slam = swProg < 0.22 ? 0 : (swProg - 0.22) / 0.78;
          const slamEase = 1 - Math.pow(1 - slam, 3);
          thrustShiftX = Math.cos(aim) * (slamEase * 6.5 - (1 - slam) * 2.5);
          thrustShiftY = Math.sin(aim) * slamEase * 4.5 - (1 - slamEase) * 3.8 * windup;
          aim += (-2.25 + slamEase * 3.55) * f;
        } else {
          // Step 1: Wide Forehand Horizontal/Diagonal Slash
          const stepLunge = Math.sin(swProg * Math.PI) * 3.2;
          thrustShiftX = Math.cos(aim) * stepLunge;
          thrustShiftY = Math.sin(aim) * stepLunge;
          aim += (-1.45 + ease * 2.85) * f;
        }
      }
    } else if (isYamato) {
      // Idle Yamato scabbard-ready iaijutsu stance at hip with subtle mythic magenta-gold shimmer
      g.save();
      g.strokeStyle = '#1e1b4b';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x - f * 8, y - 7);
      g.lineTo(x + f * 5, y - 10);
      g.stroke();
      g.strokeStyle = 'rgba(255, 92, 214, 0.85)';
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(x - f * 7, y - 7.5);
      g.lineTo(x + f * 5, y - 10.5);
      g.stroke();
      g.restore();
    }
    const flipWep = Math.cos(aim) < 0;
    const rotWep = flipWep ? Math.atan2(Math.sin(aim), -Math.cos(aim)) : aim;
    blitSprite(
      g,
      wepSpr,
      x + f * 3 + thrustShiftX,
      y - 12 + thrustShiftY,
      isYamato ? 0.54 : 0.5,
      flipWep,
      0.22,
      0.5,
      flipWep ? -rotWep : rotWep
    );
    if (isYamato) {
      // Subtle pearlescent astral aura around Yamato wielder
      const yp = 0.35 + 0.25 * Math.sin(t * 7.5);
      g.save();
      g.strokeStyle = `rgba(127, 224, 255, ${yp.toFixed(2)})`;
      g.lineWidth = 1.1;
      g.beginPath();
      g.arc(x + f * 3 + thrustShiftX, y - 12 + thrustShiftY, 10 + Math.sin(t * 5) * 1.5, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    // Animated nocked draw-hand glint & string glow while drawing a Bow!
    if (isRealBow && bowStage > 0) {
      const pullBack = bowStage * 1.4;
      const ax = x + f * 3 + Math.cos(aim) * (7 - pullBack);
      const ay = y - 12 + Math.sin(aim) * (7 - pullBack);
      g.save();
      g.fillStyle = bowStage >= 2 ? '#fde047' : '#eef4ff';
      g.fillRect(Math.round(ax - 1), Math.round(ay - 1), 2, 2);
      g.restore();
    }
    // Chambered Gun-Form glowing spark halo at muzzle
    if (isGunForm && (gear.main?.base === 'pistolblade' || gear.main?.base === 'rifleblade' || gear.main?.base === 'shotgunblade')) {
      const mDist = gear.main.base === 'pistolblade' ? 14 : 18;
      const mx = x + f * 3 + Math.cos(aim) * mDist;
      const my = y - 12 + Math.sin(aim) * mDist;
      const pulse = 0.65 + 0.35 * Math.sin(t * 14);
      g.save();
      g.strokeStyle = `rgba(254, 240, 138, ${pulse.toFixed(2)})`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(mx, my, 4.5 + pulse * 2.2, 0, Math.PI * 2);
      g.stroke();
      g.restore();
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
  const daisH = Math.max(14, Math.round(h * 0.19));
  const daisTop = h - daisH;

  // Atmospheric pixel-art stone alcove studio backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0b1020');
  grad.addColorStop(0.62, '#1a243e');
  grad.addColorStop(1, '#0f1526');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Carved stone alcove arch & masonry courses
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let by = 8; by < daisTop; by += 12) {
    ctx.fillRect(0, by, w, 1);
  }
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w / 2, Math.round(daisTop * 0.56), Math.round(w * 0.43), Math.PI, Math.PI * 2);
  ctx.moveTo(Math.round(w * 0.07), Math.round(daisTop * 0.56));
  ctx.lineTo(Math.round(w * 0.07), daisTop);
  ctx.moveTo(Math.round(w * 0.93), Math.round(daisTop * 0.56));
  ctx.lineTo(Math.round(w * 0.93), daisTop);
  ctx.stroke();

  // Ornate pixel-art pedestal dais scaled cleanly to canvas height
  ctx.fillStyle = '#080b14';
  ctx.fillRect(0, daisTop - 2, w, daisH + 2);
  ctx.fillStyle = '#232e4a';
  ctx.fillRect(0, daisTop, w, daisH);
  ctx.fillStyle = '#475985';
  ctx.fillRect(0, daisTop, w, Math.max(4, Math.round(daisH * 0.28)));
  ctx.fillStyle = '#9bb0e0';
  ctx.fillRect(0, daisTop, w, 1);

  const race = RACES[raceId] || RACES.human;
  const app = normalizeAppearance(appearance, raceId);
  const glowCol = race.traits.auraColor || app.trimColor || race.color || '#7fe0ff';
  ctx.save();
  const glowR = Math.round(Math.min(w, h) * 0.46);
  const rg = ctx.createRadialGradient(w / 2, daisTop - glowR * 0.62, 3, w / 2, daisTop - glowR * 0.62, glowR);
  rg.addColorStop(0, glowCol + '48');
  rg.addColorStop(1, glowCol + '00');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(w / 2, daisTop - glowR * 0.62, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Subtle floor ring on the dais top
  ctx.strokeStyle = glowCol + '55';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(w / 2, daisTop + Math.round(daisH * 0.34), Math.round(w * 0.25), Math.round(daisH * 0.16), 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const defaultGear =
    gearOverride ||
    (clsId === 'melee'
      ? { main: { base: 'greatsword', rar: 2 }, off: { base: 'shield', rar: 2 }, armor: { base: 'armor', rar: 2 }, belt: { base: 'belt_vanguard', rar: 2 } }
      : clsId === 'ranger'
        ? { main: { base: 'bow', rar: 2 }, off: { base: 'quiver', rar: 2 }, armor: { base: 'ev_garb', rar: 2 }, belt: { base: 'belt_stalker', rar: 2 } }
        : clsId === 'summoner'
          ? { main: { base: 'sceptre_prism', rar: 2 }, off: { base: 'ball_glass', rar: 2 }, armor: { base: 'hy_ev_es_chest', rar: 2 }, belt: { base: 'belt_shepherd', rar: 2 } }
          : clsId === 'thief'
            ? { main: { base: 'scimitar', rar: 2 }, off: { base: 'dagger', rar: 2 }, armor: { base: 'ev_garb', rar: 2 }, belt: { base: 'belt_cutthroat', rar: 2 } }
            : clsId === 'gunblade'
              ? { main: { base: 'pistolblade', rar: 2 }, off: { base: 'ammo_pouch', rar: 2 }, armor: { base: 'hy_ar_ev_chest', rar: 2 }, belt: { base: 'belt_gunbreaker', rar: 2 } }
              : clsId === 'spellblade'
                ? { main: { base: 'wandblade', rar: 2 }, off: { base: 'spell_sigil', rar: 2 }, armor: { base: 'hy_ar_es_chest', rar: 2 }, belt: { base: 'belt_spellblade', rar: 2 } }
                : { main: { base: 'staff', rar: 2 }, off: { base: 'focus', rar: 2 }, armor: { base: 'es_vestment', rar: 2 }, belt: { base: 'belt_arcanist', rar: 2 } });

  // Fit 3/4 isometric hero cleanly onto the stone dais with full headroom for tall races, horns, halos & wings!
  const fitScale = Math.max(1.65, Math.min(3.55, Math.min((daisTop - 10) / 36, (w - 14) / 42)));
  const heroWorldX = Math.round((w * 0.5) / fitScale);
  const heroWorldY = Math.round((daisTop + Math.round(daisH * 0.34)) / fitScale);

  ctx.save();
  ctx.scale(fitScale, fitScale);
  drawIsoPlayer(
    ctx,
    {
      x: heroWorldX,
      y: heroWorldY,
      z: 0,
      vx: 0,
      vy: 0,
      face: 1,
      aimAngle: Math.PI * 0.36,
      walkT: 0,
      roll: 0,
      swing: 0
    },
    clsId,
    t,
    {
      isRemote: true,
      gear: defaultGear,
      weaponBase: defaultGear?.main?.base,
      isYamato: defaultGear?.main?.u === 'yamato',
      race: raceId,
      skinColor: app.skin,
      hairColor: app.hairColor,
      eyeColor: app.eyeColor,
      cloakColor: app.cloakColor,
      trimColor: app.trimColor,
      hairStyle: app.hairStyle,
      detail: app.detail,
      backStyle: app.backStyle,
      auraStyle: app.auraStyle,
      hideHelm: app.hideHelm
    }
  );
  ctx.restore();
}

/* ============================================================================
   TERRARIA-GRADE NAMED HUB NPC PIXEL SPRITES (ALL 8 HARBOR CHARACTERS!)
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
  const frame = Math.floor(t * 2.5 + rx * 0.03) % 2;

  g.save();
  g.fillStyle = 'rgba(0,0,0,0.42)';
  g.beginPath();
  g.ellipse(rx, ry, 10, 2.8, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  const spr = getCachedSprite(`npc_v2_${npcId}_${frame}`, 56, 68, (pc) => {
    const cx = 28;
    const bob = frame === 1 ? -1 : 0;

    if (npcId === 'blacksmith') {
      // IRONJAW TORVALD: broad forge master, iron prosthetic jaw, glowing forge hammer
      const apron = makeRamp('#7d3e28');
      const skin = makeRamp('#dba582');
      const steel = makeRamp('#b8c4de');
      const ember = makeRamp('#ff7a3d');
      pc.shadedRect(cx - 9, 52, 7, 13, makeRamp('#3b2a24'));
      pc.shadedRect(cx + 2, 52, 7, 13, makeRamp('#3b2a24'));
      pc.shadedPoly([[cx - 12, 26 + bob], [cx + 12, 26 + bob], [cx + 11, 56], [cx - 11, 56]], apron);
      pc.shadedRect(cx - 14, 27 + bob, 28, 12, skin); // muscular shoulders
      pc.shadedRect(cx - 9, 28 + bob, 18, 22, apron);
      pc.shadedEllipse(cx, 18 + bob, 8, 8, skin);
      pc.shadedRect(cx - 6, 20 + bob, 12, 6, steel); // prosthetic iron jaw!
      pc.shadedRect(cx - 9, 10 + bob, 18, 5, makeRamp('#8c2d22')); // bandana
      pc.rect(cx - 4, 16 + bob, 2, 2, '#ff9a47');
      pc.rect(cx + 2, 16 + bob, 2, 2, '#ff9a47');
      // Glowing Forge Hammer resting over shoulder
      pc.line(cx + 13, 14 + bob, cx + 11, 48, '#6e492e', 3);
      pc.shadedRect(cx + 7, 6 + bob, 14, 10, steel);
      pc.shadedRect(cx + 9, 10 + bob, 10, 4, ember);
    } else if (npcId === 'scribe') {
      // LYRA OF THE PRISM: high-collared sapphire archmage + orbiting prism & codex
      const robe = makeRamp('#2d3e80');
      const cyan = makeRamp('#7fe0ff');
      const hair = makeRamp('#d4e2ff');
      pc.shadedPoly([[cx - 10, 26 + bob], [cx + 10, 26 + bob], [cx + 13, 64], [cx - 13, 64]], robe);
      pc.shadedRect(cx - 3, 27 + bob, 6, 36, cyan);
      pc.shadedEllipse(cx, 17 + bob, 7, 7, makeRamp('#f2d7c6'));
      pc.shadedPoly([[cx - 9, 11 + bob], [cx + 9, 11 + bob], [cx + 8, 25 + bob], [cx - 9, 25 + bob]], hair);
      pc.shadedEllipse(cx, 18 + bob, 6, 6, makeRamp('#f2d7c6'));
      pc.rect(cx - 3, 17 + bob, 2, 2, '#7fe0ff');
      pc.rect(cx + 2, 17 + bob, 2, 2, '#7fe0ff');
      // Orbiting sapphire crystal & floating codex
      pc.shadedPoly([[cx + 18, 14 + bob * 2], [cx + 23, 22 + bob * 2], [cx + 18, 30 + bob * 2], [cx + 13, 22 + bob * 2]], cyan);
      pc.sparkle(cx + 17, 20 + bob * 2, '#ffffff');
      pc.shadedRect(cx - 21, 30 - bob, 8, 12, makeRamp('#5c3b85'));
      pc.hline(cx - 20, 35 - bob, 6, '#f2c14e');
    } else if (npcId === 'apothecary') {
      // APOTHECARY VEX: copper goggles, bubbling emerald glass tank & glowing flask
      const coat = makeRamp('#285e47');
      const tank = makeRamp('#54d17a');
      const brass = makeRamp('#d48e3b');
      pc.shadedRect(cx - 16, 24 + bob, 7, 24, tank); // back tank
      pc.shadedPoly([[cx - 9, 26 + bob], [cx + 9, 26 + bob], [cx + 11, 64], [cx - 11, 64]], coat);
      pc.shadedEllipse(cx, 18 + bob, 7, 7, makeRamp('#d6e0cf'));
      pc.shadedPoly([[cx - 13, 13 + bob], [cx, 6 + bob], [cx + 13, 13 + bob]], makeRamp('#6e4b30'));
      pc.shadedRect(cx - 6, 15 + bob, 5, 4, brass);
      pc.shadedRect(cx + 1, 15 + bob, 5, 4, brass);
      pc.rect(cx - 5, 16 + bob, 3, 2, '#ffe066');
      pc.rect(cx + 2, 16 + bob, 3, 2, '#54d17a');
      // Bubbling crimson potion flask
      pc.shadedEllipse(cx + 14, 38 + bob, 5, 6, makeRamp('#ff5d6c'));
      pc.sparkle(cx + 14, 29 + bob * 2, '#8ee05a');
    } else if (npcId === 'cartographer') {
      // ORIN STAR-CHART: brass astrolabe halo, tricorn hat, navy cloak & spyglass
      const navy = makeRamp('#1e3a66');
      const gold = makeRamp('#f2c14e');
      pc.circle(cx, 20 + bob, 14, gold.dark);
      pc.circle(cx, 20 + bob, 11, '#090b14');
      pc.clearPx(cx, 20 + bob);
      pc.shadedPoly([[cx - 10, 26 + bob], [cx + 10, 26 + bob], [cx + 13, 64], [cx - 13, 64]], navy);
      pc.shadedEllipse(cx, 18 + bob, 7, 7, makeRamp('#e5be9e'));
      pc.shadedPoly([[cx - 13, 13 + bob], [cx - 5, 7 + bob], [cx + 5, 7 + bob], [cx + 13, 13 + bob]], makeRamp('#1a2742'));
      pc.hline(cx - 9, 12 + bob, 18, gold.light);
      pc.shadedRect(cx + 10, 34 + bob, 12, 4, gold); // brass spyglass
    } else if (npcId === 'classmaster') {
      // WARDEN KAELEN: silver plate, crimson mantle, white veteran beard & planted greatsword
      const cape = makeRamp('#7d1c30');
      const plate = makeRamp('#8a98ba');
      const gold = makeRamp('#f2c14e');
      pc.shadedPoly([[cx - 14, 26 + bob], [cx + 14, 26 + bob], [cx + 17, 62], [cx - 17, 62]], cape);
      pc.shadedRect(cx - 9, 26 + bob, 18, 36, plate);
      pc.shadedRect(cx - 3, 28 + bob, 6, 16, gold);
      pc.shadedEllipse(cx, 17 + bob, 7, 7, makeRamp('#dfb99c'));
      pc.shadedRect(cx - 7, 10 + bob, 14, 4, makeRamp('#eef2fc'));
      pc.shadedPoly([[cx - 6, 20 + bob], [cx + 6, 20 + bob], [cx, 27 + bob]], makeRamp('#eef2fc'));
      // Planted silver greatsword
      pc.shadedRect(cx + 13, 18 + bob, 4, 44, makeRamp('#eef4ff'));
      pc.shadedRect(cx + 9, 32 + bob, 12, 4, gold);
    } else if (npcId === 'spirit_broker') {
      // MAREN: levitating porcelain-masked spirit medium with glowing paper soul seals
      const hover = -6 + bob * 2;
      const robe = makeRamp('#224663');
      const teal = makeRamp('#9bf2ea');
      pc.shadedPoly([[cx - 10, 24 + hover], [cx + 10, 24 + hover], [cx + 13, 58 + hover], [cx, 64 + hover], [cx - 13, 58 + hover]], robe);
      pc.shadedRect(cx - 3, 26 + hover, 6, 30, teal);
      pc.shadedEllipse(cx, 16 + hover, 8, 9, makeRamp('#1b2e42'));
      pc.shadedEllipse(cx, 17 + hover, 6, 6, makeRamp('#e6f7fc')); // porcelain mask
      pc.rect(cx - 4, 16 + hover, 2, 2, '#5eead4');
      pc.rect(cx + 2, 16 + hover, 2, 2, '#c084fc');
      // Orbiting paper soul seals
      pc.shadedRect(cx - 21, 24 + hover - bob * 2, 5, 11, makeRamp('#ffe89e'));
      pc.vline(cx - 19, 26 + hover - bob * 2, 7, '#ff5d6c');
      pc.shadedRect(cx + 16, 28 + hover + bob * 2, 5, 11, makeRamp('#ffe89e'));
      pc.vline(cx + 18, 30 + hover + bob * 2, 7, '#5eead4');
    } else if (npcId === 'vessa') {
      // SISTER VESSA: hooded emerald harbor shelter keeper with glowing storm-lantern
      const cloak = makeRamp('#2e6e58');
      const trim = makeRamp('#86efac');
      pc.shadedPoly([[cx - 10, 25 + bob], [cx + 10, 25 + bob], [cx + 13, 64], [cx - 13, 64]], cloak);
      pc.shadedRect(cx - 3, 28 + bob, 6, 34, trim);
      pc.shadedEllipse(cx, 17 + bob, 8, 8, cloak);
      pc.shadedEllipse(cx + 1, 18 + bob, 5, 5, makeRamp('#edd0b8'));
      pc.rect(cx + 1, 17 + bob, 2, 2, '#2e6e58');
      // Hanging warm harbor storm-lantern
      pc.shadedRect(cx + 12, 34 + bob, 8, 12, makeRamp('#4f3829'));
      pc.shadedRect(cx + 14, 36 + bob, 4, 8, makeRamp('#ffe066'));
      pc.px(cx + 15, 38 + bob, '#ffffff');
    } else {
      // PELL: cheerful harbor provisioner with striped merchant apron & coin satchel
      const vest = makeRamp('#b84258');
      const apron = makeRamp('#e8d8c5');
      pc.shadedPoly([[cx - 10, 26 + bob], [cx + 10, 26 + bob], [cx + 11, 64], [cx - 11, 64]], vest);
      pc.shadedRect(cx - 6, 30 + bob, 12, 32, apron);
      pc.shadedEllipse(cx, 18 + bob, 7, 7, makeRamp('#e8bc99'));
      pc.shadedPoly([[cx - 9, 14 + bob], [cx + 9, 14 + bob], [cx + 7, 8 + bob], [cx - 7, 8 + bob]], vest);
      pc.rect(cx - 3, 17 + bob, 2, 2, '#1e293b');
      pc.rect(cx + 2, 17 + bob, 2, 2, '#1e293b');
      // Gold coin pouch
      pc.shadedEllipse(cx + 11, 42 + bob, 4, 5, makeRamp('#f2c14e'));
    }

    pc.applyPixelBevel(0.18);
    pc.autoOutline('#090b14');
  });

  blitSprite(g, spr, rx, ry, 0.5, false, 0.5, 1.0);
}

/* ============================================================================
   TERRARIA-GRADE SUMMONER PASSIVE MINION PIXEL SPRITES (ALL 6 ARCHETYPES!)
   ============================================================================ */
export function drawMinion(g: CanvasRenderingContext2D, m: any, t: number) {
  const x = Math.round(m.x);
  const y = Math.round(m.y);
  const f = (m.face || 1) >= 0 ? 1 : -1;
  const seed = Number(m.seed) || 0;
  const id = m.archId || 'skel_vanguard';
  const auraCol = m.ownerColor || '#7fe0ff';
  const frame = Math.floor(t * 6 + seed) % 2;

  // Alliance ground ring
  g.save();
  g.fillStyle = m.ownerColor ? `${m.ownerColor}44` : 'rgba(127, 224, 255, 0.24)';
  g.beginPath();
  g.ellipse(x, y - 1, 8.5, 2.5, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  const spr = getCachedSprite(`minion_v2_${id}_${auraCol}_${frame}`, 48, 52, (pc) => {
    const cx = 24;
    const bob = frame === 1 ? -1 : 0;
    const step = frame === 0 ? 2 : -2;
    const aura = makeRamp(auraCol);

    if (id === 'skel_vanguard') {
      const bone = makeRamp('#e6ecf8');
      const steel = makeRamp('#64749c');
      const cloak = makeRamp('#2a3b63');
      pc.shadedPoly([[cx - 4, 20 + bob], [cx - 14, 42], [cx - 5, 42]], cloak);
      pc.shadedRect(cx - 5 + step, 38, 4, 11, bone);
      pc.shadedRect(cx + 1 - step, 38, 4, 11, bone);
      pc.shadedRect(cx - 7, 22 + bob, 14, 16, steel);
      pc.hline(cx - 5, 26 + bob, 10, bone.light);
      pc.hline(cx - 5, 30 + bob, 10, bone.light);
      pc.circle(cx, 33 + bob, 2.5, aura.glint);
      // Horned skull helm
      pc.shadedEllipse(cx, 15 + bob, 6, 6, bone);
      pc.line(cx - 5, 12 + bob, cx - 9, 7 + bob, bone.light, 2);
      pc.line(cx + 5, 12 + bob, cx + 9, 7 + bob, bone.light, 2);
      pc.rect(cx + 1, 14 + bob, 3, 2, '#5eead4');
      // Kite Shield & Soul Halberd
      pc.shadedPoly([[cx - 12, 24 + bob], [cx - 5, 24 + bob], [cx - 5, 36 + bob], [cx - 8, 40 + bob], [cx - 12, 36 + bob]], steel);
      pc.line(cx + 10, 8 + bob, cx + 10, 46, '#6e5240', 2);
      pc.shadedPoly([[cx + 10, 6 + bob], [cx + 20, 11 + bob], [cx + 16, 20 + bob], [cx + 10, 16 + bob]], makeRamp('#5eead4'));
    } else if (id === 'glass_wraith') {
      const ice = makeRamp('#67e8f9');
      const vio = makeRamp('#c084fc');
      pc.shadedPoly([[cx - 9, 18 + bob], [cx + 9, 18 + bob], [cx + 11, 44], [cx, 38], [cx - 11, 44]], ice);
      pc.shadedPoly([[cx, 20 + bob], [cx + 5, 30 + bob], [cx, 38 + bob], [cx - 5, 30 + bob]], vio);
      pc.shadedEllipse(cx, 13 + bob, 7, 7, ice);
      pc.shadedPoly([[cx - 2, 6 + bob], [cx, 1 + bob], [cx + 2, 6 + bob]], vio);
      pc.rect(cx - 4, 12 + bob, 3, 2, '#1e3a8a');
      pc.rect(cx + 2, 12 + bob, 3, 2, '#1e3a8a');
      pc.px(cx - 3, 12 + bob, '#ffffff');
      pc.px(cx + 3, 12 + bob, '#ffffff');
      pc.sparkle(cx + 14, 18 - bob * 3, '#ffffff', '#e879f9');
    } else if (id === 'ink_sentinel') {
      const ink = makeRamp('#3b1566');
      const gold = makeRamp('#f2c14e');
      for (let i = -2; i <= 2; i++) {
        pc.line(cx + i * 3, 36 + bob, cx + i * 4 + step, 48, ink.dark, 2);
      }
      pc.shadedRect(cx - 9, 12 + bob, 18, 26, ink);
      pc.hline(cx - 9, 13 + bob, 18, gold.light);
      pc.hline(cx - 9, 36 + bob, 18, gold.light);
      pc.shadedEllipse(cx, 24 + bob, 6, 5, makeRamp('#090414'));
      pc.shadedEllipse(cx + 1, 24 + bob, 3, 3, makeRamp('#e879f9'));
      pc.px(cx + 2, 24 + bob, '#ffffff');
      pc.shadedRect(cx + 9, 22 + bob, 9, 4, makeRamp('#f0abfc'));
    } else if (id === 'tallow_golem') {
      const wax = makeRamp('#d49a4c');
      const iron = makeRamp('#3b333c');
      const fire = makeRamp('#ff6b2b');
      pc.shadedRect(cx - 10 + step, 38, 7, 11, wax);
      pc.shadedRect(cx + 3 - step, 38, 7, 11, wax);
      pc.shadedRect(cx - 13, 16 + bob, 26, 24, wax);
      pc.shadedRect(cx - 8, 22 + bob, 16, 11, iron);
      pc.shadedRect(cx - 6, 24 + bob, 12, 7, fire);
      pc.vline(cx, 22 + bob, 11, iron.mid);
      // Giant fists
      pc.shadedRect(cx - 19, 22 + bob + step, 6, 15, wax);
      pc.shadedRect(cx + 13, 22 + bob - step, 6, 15, wax);
      // Triple candle-flame brazier crown
      pc.shadedRect(cx - 9, 12 + bob, 18, 4, iron);
      pc.shadedPoly([[cx - 6, 12 + bob], [cx - 5, 5 + bob], [cx - 3, 12 + bob]], fire);
      pc.shadedPoly([[cx - 2, 12 + bob], [cx, 2 + bob - frame], [cx + 2, 12 + bob]], makeRamp('#ffe066'));
      pc.shadedPoly([[cx + 3, 12 + bob], [cx + 5, 5 + bob], [cx + 6, 12 + bob]], fire);
    } else if (id === 'storm_sprite') {
      const bolt = makeRamp('#38bdf8');
      const core = makeRamp('#ffe066');
      const flap = frame === 0 ? -5 : 5;
      pc.shadedPoly([[cx - 4, 22], [cx - 20, 12 + flap], [cx - 16, 24 + flap], [cx - 4, 26]], bolt);
      pc.shadedPoly([[cx + 4, 22], [cx + 20, 12 + flap], [cx + 16, 24 + flap], [cx + 4, 26]], bolt);
      pc.shadedEllipse(cx, 24 + bob, 7, 7, core);
      pc.circle(cx, 24 + bob, 4, '#ffffff');
      pc.px(cx + 2, 23 + bob, '#0284c7');
      pc.sparkle(cx + 12, 14 - flap, '#ffe066', '#ffffff');
    } else {
      // Abyssal Void Reaper
      const shroud = makeRamp('#4c1d95');
      const edge = makeRamp('#5eead4');
      pc.shadedPoly([[cx - 10, 18 + bob], [cx + 10, 18 + bob], [cx + 13, 46], [cx + 4, 41], [cx, 48], [cx - 5, 41], [cx - 13, 46]], shroud);
      pc.shadedEllipse(cx, 13 + bob, 7, 7, shroud);
      pc.rect(cx - 4, 11 + bob, 9, 5, '#090412');
      pc.rect(cx - 2, 13 + bob, 2, 2, '#f43f5e');
      pc.rect(cx + 2, 13 + bob, 2, 2, '#f43f5e');
      // Crescent Void Scythe
      pc.line(cx + 11, 7 + bob, cx + 10, 46, '#c084fc', 2);
      pc.shadedPoly([[cx + 11, 6 + bob], [cx + 23, 9 + bob], [cx + 20, 19 + bob], [cx + 14, 12 + bob]], edge);
    }

    pc.applyPixelBevel(0.18);
    pc.autoOutline('#090b14');
  });

  const hoverY =
    id === 'glass_wraith' || id === 'ink_sentinel' || id === 'storm_sprite' || id === 'void_reaper'
      ? -4 + Math.sin(t * 5 + seed) * 2
      : 0;
  blitSprite(g, spr, x, y + hoverY, 0.5, f < 0, 0.5, 1.0);
}
