/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Bespoke 3/4 Isometric Hub NPC, Vow Monument & Captive Cage Renderer
 *
 * Every Dry Harbor & Astrolabe Sanctum NPC has a unique, multi-material 3/4 silhouette:
 * - Grounded elliptical contact shadow + character-anchored storytelling ground prop/halo
 * - Crisp #090d16 outer silhouette backing for immediate figure-ground readability
 * - Unified NW key light + material speculars + bespoke animated idle loops
 * - True back-to-front depth layering (orbiting seals, cloaks, and captive cage bars)
 */

import { ISO_ELLIPSE_Y } from './isoWorld';
import { ORTHO_SHADOW_DX, ORTHO_SHADOW_DY } from './isoProjectionAndLighting';
import { getSoftShadowSprite } from './pbrSurfaceEngine';

function drawGroundShadow(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lift = 0,
  alpha = 0.48
): void {
  const rx = Math.max(4, radius * (1 - lift * 0.014));
  const ry = Math.max(2.4, rx * ISO_ELLIPSE_Y);
  const ox = x + ORTHO_SHADOW_DX * Math.max(0.8, lift * 0.16);
  const oy = y + 1.5 + ORTHO_SHADOW_DY * Math.max(0.6, lift * 0.12);
  const softSpr = getSoftShadowSprite('dark');
  const contactSpr = getSoftShadowSprite('contact');
  g.save();
  if (softSpr) {
    g.globalAlpha = alpha * Math.max(0.45, 1 - lift * 0.025);
    g.drawImage(softSpr, ox - rx * 1.32, oy - ry * 1.24, rx * 2.64, ry * 2.48);
  } else {
    g.fillStyle = `rgba(4, 7, 15, ${(alpha * Math.max(0.42, 1 - lift * 0.025)).toFixed(3)})`;
    g.beginPath();
    g.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }
  if (contactSpr) {
    g.globalAlpha = alpha * 0.65;
    g.drawImage(contactSpr, x - rx * 0.85, y + 1.2 - ry * 0.78, rx * 1.7, ry * 1.56);
  } else {
    g.fillStyle = `rgba(2, 4, 10, ${(alpha * 0.55).toFixed(3)})`;
    g.beginPath();
    g.ellipse(x, y + 1.2, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function drawBoots(
  g: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  spread: number,
  bootCol: string,
  hiCol: string
): void {
  // Left & right 3/4 grounded boots
  for (const s of [-1, 1]) {
    const bx = rx + s * spread;
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(bx, ry - 1.5, 4.1, 2.7, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bootCol;
    g.beginPath();
    g.ellipse(bx, ry - 1.7, 3.1, 1.9, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hiCol;
    g.fillRect(bx - 1.8, ry - 2.6, 2.2, 1.1);
  }
}

function drawPedestalRing(
  g: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  radius: number,
  color: string,
  alpha = 0.28,
  t = 0
): void {
  g.save();
  g.strokeStyle = color;
  g.globalAlpha = alpha + Math.sin(t * 2.2 + rx * 0.05) * 0.06;
  g.lineWidth = 1.15;
  g.beginPath();
  g.ellipse(rx, ry + 1.2, radius, radius * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/* ============================================================================
   1. IRONJAW TORVALD (blacksmith) — Broad Forge-Smith, Iron Jaw, Anvil & Hammer
   ============================================================================ */
function drawBlacksmith(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const phase = (t * 1.45 + rx * 0.02) % (Math.PI * 2);
  const strikeWave = Math.max(0, Math.sin(phase));
  const hammerSwing = Math.pow(strikeWave, 3); // sharp forge tap!
  const breath = Math.sin(t * 2.3) * 0.7;

  drawGroundShadow(g, rx, ry, 14.5, 0, 0.56);
  drawPedestalRing(g, rx, ry, 16, '#fb923c', 0.24, t);

  // Grounded 3/4 Iron Anvil + glowing ember trough to Torvald's right
  const ax = rx + 13.5;
  const ay = ry + 1.5;
  drawGroundShadow(g, ax, ay, 8.2, 0, 0.5);
  // Anvil pedestal & waist
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(ax - 7, ay);
  g.lineTo(ax - 5.5, ay - 6.5);
  g.lineTo(ax - 9, ay - 9.5);
  g.lineTo(ax - 5, ay - 12);
  g.lineTo(ax + 7.5, ay - 12);
  g.lineTo(ax + 10.5, ay - 9.2);
  g.lineTo(ax + 5.5, ay - 6.5);
  g.lineTo(ax + 7, ay);
  g.closePath();
  g.fill();
  g.fillStyle = '#334155';
  g.beginPath();
  g.moveTo(ax - 5.8, ay - 0.8);
  g.lineTo(ax - 4.4, ay - 6.5);
  g.lineTo(ax + 4.4, ay - 6.5);
  g.lineTo(ax + 5.8, ay - 0.8);
  g.closePath();
  g.fill();
  // Anvil horn & steel top face
  g.fillStyle = '#475569';
  g.beginPath();
  g.moveTo(ax - 8, ay - 9.5);
  g.lineTo(ax - 4.5, ay - 11.2);
  g.lineTo(ax + 6.8, ay - 11.2);
  g.lineTo(ax + 9.2, ay - 9.2);
  g.lineTo(ax + 5.2, ay - 6.8);
  g.lineTo(ax - 4.8, ay - 6.8);
  g.closePath();
  g.fill();
  g.fillStyle = '#94a3b8';
  g.fillRect(ax - 4.5, ay - 11.1, 10.8, 2.2);
  // White-hot ingot resting on anvil
  g.fillStyle = '#ea580c';
  g.fillRect(ax - 2.6, ay - 12.2, 6.2, 2.2);
  g.fillStyle = '#fde047';
  g.fillRect(ax - 1.6, ay - 11.9, 4.0, 1.3);

  // Plated dark-iron boots
  drawBoots(g, rx, ry, 4.6, '#3b2c26', '#786259');

  // Heavy scorched-leather forge apron & broad muscular torso
  const ty = ry - 11.5 + breath;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 10.5, ty - 9);
  g.lineTo(rx + 10.5, ty - 9);
  g.lineTo(rx + 9.2, ry - 2);
  g.lineTo(rx - 9.2, ry - 2);
  g.closePath();
  g.fill();
  // Broad muscular shoulders (lit NW, shaded SE)
  g.fillStyle = '#c28b67';
  g.beginPath();
  g.ellipse(rx, ty - 5.5, 9.6, 5.4, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e5b592';
  g.beginPath();
  g.ellipse(rx - 2.6, ty - 6.4, 5.2, 3.0, -0.15, 0, Math.PI * 2);
  g.fill();
  // Heavy riveted forge apron
  g.fillStyle = '#6b2e1f';
  g.beginPath();
  g.moveTo(rx - 7.4, ty - 6.5);
  g.lineTo(rx + 7.4, ty - 6.5);
  g.lineTo(rx + 8.0, ry - 2.8);
  g.lineTo(rx - 8.0, ry - 2.8);
  g.closePath();
  g.fill();
  g.fillStyle = '#92412c';
  g.beginPath();
  g.moveTo(rx - 6.8, ty - 6.2);
  g.lineTo(rx - 0.5, ty - 6.2);
  g.lineTo(rx - 0.5, ry - 3.2);
  g.lineTo(rx - 7.2, ry - 3.2);
  g.closePath();
  g.fill();
  // Cross leather shoulder straps & brass rivets + tool belt
  g.strokeStyle = '#3b1d14';
  g.lineWidth = 2.0;
  g.beginPath();
  g.moveTo(rx - 6.2, ty - 8.2);
  g.lineTo(rx - 4.2, ty - 1.5);
  g.moveTo(rx + 6.2, ty - 8.2);
  g.lineTo(rx + 4.2, ty - 1.5);
  g.stroke();
  g.fillStyle = '#451a12';
  g.fillRect(rx - 7.8, ty + 1.8, 15.6, 2.8);
  g.fillStyle = '#f59e0b';
  g.fillRect(rx - 2.2, ty + 1.6, 4.4, 3.2);
  g.fillRect(rx - 6.2, ty - 4.8, 1.4, 1.4);
  g.fillRect(rx + 4.8, ty - 4.8, 1.4, 1.4);

  // Left gauntleted forearm braced on hip
  g.fillStyle = '#090d16';
  g.beginPath();
  g.ellipse(rx - 8.6, ty - 0.8, 3.5, 4.6, 0.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#c28b67';
  g.beginPath();
  g.ellipse(rx - 8.6, ty - 1.4, 2.5, 3.6, 0.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#52607a';
  g.fillRect(rx - 10.6, ty + 0.5, 4.0, 2.8);

  // Head + Crimson Bandana + Iconic Riveted Steel Prosthetic Jaw
  const hy = ty - 13.5;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx, hy, 6.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#d49e79';
  g.beginPath();
  g.arc(rx, hy, 5.1, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ebc0a0';
  g.beginPath();
  g.arc(rx - 1.4, hy - 1.2, 2.8, 0, Math.PI * 2);
  g.fill();
  // Riveted Iron Jaw!
  g.fillStyle = '#090d16';
  g.beginPath();
  g.roundRect(rx - 4.9, hy + 0.6, 9.8, 4.7, 1.8);
  g.fill();
  g.fillStyle = '#94a3b8';
  g.beginPath();
  g.roundRect(rx - 4.1, hy + 1.1, 8.2, 3.5, 1.4);
  g.fill();
  g.fillStyle = '#e2e8f0';
  g.fillRect(rx - 3.6, hy + 1.3, 4.0, 1.4);
  // Jaw rivets
  g.fillStyle = '#1e293b';
  g.fillRect(rx - 3.2, hy + 2.8, 1.1, 1.1);
  g.fillRect(rx + 2.1, hy + 2.8, 1.1, 1.1);
  g.fillRect(rx - 0.6, hy + 3.0, 1.2, 1.1);
  // Fierce ember-lit eyes
  g.fillStyle = '#1f120d';
  g.fillRect(rx - 3.4, hy - 1.5, 2.2, 1.5);
  g.fillRect(rx + 1.3, hy - 1.5, 2.2, 1.5);
  g.fillStyle = '#fb923c';
  g.fillRect(rx - 2.9, hy - 1.3, 1.3, 1.1);
  g.fillRect(rx + 1.8, hy - 1.3, 1.3, 1.1);
  // Crimson forge bandana & trailing wind tail
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx, hy - 1.4, 5.6, Math.PI * 1.05, Math.PI * 1.95);
  g.closePath();
  g.fill();
  g.fillStyle = '#b91c1c';
  g.beginPath();
  g.arc(rx, hy - 1.6, 4.8, Math.PI * 1.05, Math.PI * 1.95);
  g.closePath();
  g.fill();
  g.fillStyle = '#ef4444';
  g.fillRect(rx - 4.6, hy - 3.8, 5.4, 1.8);
  // Fluttering bandana knot tails
  const tailWave = Math.sin(t * 4.5) * 1.4;
  g.strokeStyle = '#dc2626';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(rx - 4.8, hy - 2.6);
  g.quadraticCurveTo(rx - 8.2, hy - 2.4 + tailWave, rx - 10.5, hy + 0.6 + tailWave);
  g.stroke();

  // Right arm & Animated Glowing Forge Hammer (hefts and taps toward anvil!)
  const hAng = -0.78 + hammerSwing * 1.18;
  g.save();
  g.translate(rx + 7.2, ty - 4.2);
  g.rotate(hAng);
  // Forearm
  g.fillStyle = '#090d16';
  g.fillRect(-2.4, -2.0, 5.2, 9.0);
  g.fillStyle = '#c28b67';
  g.fillRect(-1.6, -1.2, 3.6, 7.4);
  // Ash-wood haft
  g.fillStyle = '#090d16';
  g.fillRect(-1.5, -16.5, 4.0, 21.0);
  g.fillStyle = '#78482a';
  g.fillRect(-0.7, -15.6, 2.4, 19.2);
  // Heavy iron hammer head with glowing heated face
  g.fillStyle = '#090d16';
  g.fillRect(-6.8, -21.0, 14.6, 7.6);
  g.fillStyle = '#64748b';
  g.fillRect(-5.8, -20.0, 12.6, 5.6);
  g.fillStyle = '#cbd5e1';
  g.fillRect(-5.4, -19.6, 11.8, 2.1);
  g.fillStyle = '#ff7a3d';
  g.fillRect(-5.0, -16.5, 11.0, 1.8);
  g.fillStyle = '#fef08a';
  g.fillRect(-3.6, -16.2, 8.2, 1.0);
  g.restore();

  // Rising forge sparks when hammer taps anvil!
  if (hammerSwing > 0.55) {
    g.save();
    for (let i = 0; i < 4; i++) {
      const sp = (t * 8 + i * 1.7) % 1;
      const sx = ax + Math.cos(i * 2.1 + t * 3) * (3 + sp * 9);
      const sy = ay - 12 - sp * 14 + sp * sp * 6;
      g.fillStyle = i % 2 === 0 ? '#fef08a' : '#fb923c';
      g.globalAlpha = 1 - sp;
      g.fillRect(sx, sy, 1.8, 1.8);
    }
    g.restore();
  }
}

/* ============================================================================
   2. LYRA OF THE PRISM (scribe) — Archivist Mantle, Levitating Codex & Prism
   ============================================================================ */
function drawScribe(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const breath = Math.sin(t * 2.1 + 0.8) * 0.8;
  const prismBob = Math.sin(t * 3.1) * 2.6;
  const bookBob = Math.sin(t * 2.6 + 1.5) * 1.8;

  drawGroundShadow(g, rx, ry, 11.5, 0, 0.48);
  drawPedestalRing(g, rx, ry, 14.5, '#7fe0ff', 0.28, t);

  // Subtle arcane rune floor glint
  g.save();
  g.strokeStyle = 'rgba(127, 224, 255, 0.28)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.ellipse(rx, ry + 1.2, 10.5, 10.5 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  const ty = ry - 12 + breath;
  // Flowing high-collared sapphire-indigo archivist gown
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 7.5, ty - 9.5);
  g.lineTo(rx + 7.5, ty - 9.5);
  g.lineTo(rx + 10.2, ry + 0.5);
  g.lineTo(rx - 10.2, ry + 0.5);
  g.closePath();
  g.fill();
  g.fillStyle = '#1e2f66';
  g.beginPath();
  g.moveTo(rx - 6.4, ty - 8.6);
  g.lineTo(rx + 6.4, ty - 8.6);
  g.lineTo(rx + 9.0, ry - 0.4);
  g.lineTo(rx - 9.0, ry - 0.4);
  g.closePath();
  g.fill();
  // NW highlight fold
  g.fillStyle = '#334e99';
  g.beginPath();
  g.moveTo(rx - 6.2, ty - 8.4);
  g.lineTo(rx - 1.2, ty - 8.4);
  g.lineTo(rx - 2.6, ry - 0.6);
  g.lineTo(rx - 8.4, ry - 0.6);
  g.closePath();
  g.fill();
  // Luminous cyan & gold center stole
  g.fillStyle = '#38bdf8';
  g.fillRect(rx - 2.2, ty - 7.5, 4.4, 18.8);
  g.fillStyle = '#bae6fd';
  g.fillRect(rx - 1.2, ty - 7.0, 1.5, 17.8);
  g.strokeStyle = '#f2c14e';
  g.lineWidth = 1.0;
  g.strokeRect(rx - 2.4, ty - 7.4, 4.8, 18.4);
  // Gold hem embroidery
  g.fillStyle = '#f2c14e';
  g.fillRect(rx - 8.2, ry - 2.2, 16.4, 1.2);

  // High winged archmage collar behind head
  const hy = ty - 13.8;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 8.8, ty - 7.2);
  g.lineTo(rx - 10.2, hy - 3.5);
  g.lineTo(rx, hy - 0.5);
  g.lineTo(rx + 10.2, hy - 3.5);
  g.lineTo(rx + 8.8, ty - 7.2);
  g.closePath();
  g.fill();
  g.fillStyle = '#312e81';
  g.beginPath();
  g.moveTo(rx - 7.6, ty - 7.4);
  g.lineTo(rx - 8.8, hy - 2.5);
  g.lineTo(rx, hy + 0.2);
  g.lineTo(rx + 8.8, hy - 2.5);
  g.lineTo(rx + 7.6, ty - 7.4);
  g.closePath();
  g.fill();
  g.strokeStyle = '#7fe0ff';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(rx - 8.6, hy - 2.4);
  g.lineTo(rx, hy + 0.2);
  g.lineTo(rx + 8.6, hy - 2.4);
  g.stroke();

  // Head + Silver-white windswept hair + Prism Circlet
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx, hy, 5.8, 0, Math.PI * 2);
  g.fill();
  // Silver hair back locks
  g.fillStyle = '#cbd5f5';
  g.beginPath();
  g.ellipse(rx, hy + 1.0, 6.2, 5.4, 0, 0, Math.PI * 2);
  g.fill();
  // Face
  g.fillStyle = '#f3d8c7';
  g.beginPath();
  g.arc(rx, hy + 0.5, 4.3, 0, Math.PI * 2);
  g.fill();
  // Silver bangs & circlet
  g.fillStyle = '#eef4ff';
  g.beginPath();
  g.arc(rx, hy - 1.2, 4.9, Math.PI * 1.05, Math.PI * 1.95);
  g.fill();
  g.fillStyle = '#f2c14e';
  g.fillRect(rx - 4.2, hy - 3.6, 8.4, 1.3);
  g.fillStyle = '#7fe0ff';
  g.beginPath();
  g.moveTo(rx, hy - 5.6);
  g.lineTo(rx + 1.7, hy - 3.1);
  g.lineTo(rx, hy - 1.6);
  g.lineTo(rx - 1.7, hy - 3.1);
  g.closePath();
  g.fill();
  // Luminous sapphire eyes
  g.fillStyle = '#0284c7';
  g.fillRect(rx - 2.6, hy + 0.1, 1.6, 1.4);
  g.fillRect(rx + 1.1, hy + 0.1, 1.6, 1.4);
  g.fillStyle = '#e0f2fe';
  g.fillRect(rx - 2.4, hy + 0.1, 0.8, 0.8);
  g.fillRect(rx + 1.3, hy + 0.1, 0.8, 0.8);

  // Left: Levitating Open Illuminated Codex
  const bx = rx - 14.5;
  const by = ty - 4.5 + bookBob;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(bx - 6.8, by - 3.8);
  g.lineTo(bx, by - 1.8);
  g.lineTo(bx + 6.8, by - 3.8);
  g.lineTo(bx + 6.2, by + 4.4);
  g.lineTo(bx, by + 6.0);
  g.lineTo(bx - 6.2, by + 4.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#581c87';
  g.beginPath();
  g.moveTo(bx - 6.0, by - 2.8);
  g.lineTo(bx, by - 1.0);
  g.lineTo(bx + 6.0, by - 2.8);
  g.lineTo(bx + 5.4, by + 3.8);
  g.lineTo(bx, by + 5.2);
  g.lineTo(bx - 5.4, by + 3.8);
  g.closePath();
  g.fill();
  // Illuminated parchment pages
  g.fillStyle = '#fef3c7';
  g.beginPath();
  g.moveTo(bx - 4.9, by - 2.2);
  g.lineTo(bx - 0.5, by - 0.8);
  g.lineTo(bx - 0.5, by + 4.2);
  g.lineTo(bx - 4.5, by + 3.0);
  g.closePath();
  g.fill();
  g.fillStyle = '#fde68a';
  g.beginPath();
  g.moveTo(bx + 4.9, by - 2.2);
  g.lineTo(bx + 0.5, by - 0.8);
  g.lineTo(bx + 0.5, by + 4.2);
  g.lineTo(bx + 4.5, by + 3.0);
  g.closePath();
  g.fill();
  g.fillStyle = '#38bdf8';
  g.fillRect(bx - 3.6, by, 2.2, 0.9);
  g.fillRect(bx + 1.4, by + 0.6, 2.2, 0.9);

  // Right: Faceted Hovering Sapphire Prism + Orbiting Refraction Flecks
  const px = rx + 13.8;
  const py = ty - 11.5 + prismBob;
  g.save();
  g.fillStyle = 'rgba(127, 224, 255, 0.24)';
  g.beginPath();
  g.arc(px, py, 8.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(px, py - 8.6);
  g.lineTo(px + 5.4, py);
  g.lineTo(px, py + 8.6);
  g.lineTo(px - 5.4, py);
  g.closePath();
  g.fill();
  g.fillStyle = '#0284c7';
  g.beginPath();
  g.moveTo(px, py - 7.4);
  g.lineTo(px + 4.2, py);
  g.lineTo(px, py + 7.4);
  g.lineTo(px - 4.2, py);
  g.closePath();
  g.fill();
  // Lit NW facet
  g.fillStyle = '#7fe0ff';
  g.beginPath();
  g.moveTo(px, py - 7.4);
  g.lineTo(px - 4.2, py);
  g.lineTo(px, py + 1.2);
  g.closePath();
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(px, py - 6.8);
  g.lineTo(px - 2.1, py - 1.2);
  g.lineTo(px, py - 1.8);
  g.closePath();
  g.fill();
  // Orbiting crystal motes
  for (let i = 0; i < 2; i++) {
    const a = t * 2.8 + i * Math.PI;
    const mx = px + Math.cos(a) * 7.2;
    const my = py + Math.sin(a) * 3.4;
    g.fillStyle = i === 0 ? '#e0f2fe' : '#c084fc';
    g.fillRect(mx - 1, my - 1, 2.0, 2.0);
  }
  g.restore();
}

/* ============================================================================
   3. QUARTERMASTER PELL / ORIN MERCHANT (shop) — Provisioner Coat, Chest & Scales
   ============================================================================ */
function drawMerchant(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const breath = Math.sin(t * 2.2 + 1.2) * 0.7;
  const scaleTilt = Math.sin(t * 2.0) * 0.16;

  drawGroundShadow(g, rx, ry, 13.0, 0, 0.5);
  drawPedestalRing(g, rx, ry, 15, '#f59e0b', 0.26, t);

  // Small gilded strongbox / merchant coffer on floor beside left boot
  const cx = rx - 13.5;
  const cy = ry + 1;
  drawGroundShadow(g, cx, cy, 6.5, 0, 0.45);
  g.fillStyle = '#090d16';
  g.fillRect(cx - 6.2, cy - 8.5, 12.4, 8.8);
  g.fillStyle = '#78350f';
  g.fillRect(cx - 5.2, cy - 7.5, 10.4, 6.8);
  g.fillStyle = '#b45309';
  g.fillRect(cx - 5.2, cy - 7.5, 10.4, 2.6);
  g.fillStyle = '#f59e0b';
  g.fillRect(cx - 5.2, cy - 5.2, 10.4, 1.2);
  g.fillRect(cx - 1.3, cy - 5.8, 2.6, 2.6);

  drawBoots(g, rx, ry, 4.0, '#4a2c1c', '#7c4d32');

  const ty = ry - 11.2 + breath;
  // Burgundy harbor greatcoat + cream striped linen apron
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 8.8, ty - 8.5);
  g.lineTo(rx + 8.8, ty - 8.5);
  g.lineTo(rx + 9.4, ry - 1.6);
  g.lineTo(rx - 9.4, ry - 1.6);
  g.closePath();
  g.fill();
  g.fillStyle = '#881337';
  g.beginPath();
  g.moveTo(rx - 7.6, ty - 7.6);
  g.lineTo(rx + 7.6, ty - 7.6);
  g.lineTo(rx + 8.2, ry - 2.4);
  g.lineTo(rx - 8.2, ry - 2.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#be123c';
  g.beginPath();
  g.moveTo(rx - 7.4, ty - 7.4);
  g.lineTo(rx - 1.8, ty - 7.4);
  g.lineTo(rx - 2.2, ry - 2.6);
  g.lineTo(rx - 7.8, ry - 2.6);
  g.closePath();
  g.fill();
  // Striped provisioner apron
  g.fillStyle = '#f5e8d5';
  g.fillRect(rx - 4.4, ty - 5.2, 8.8, 13.2);
  g.fillStyle = '#d6c0a3';
  g.fillRect(rx - 2.4, ty - 5.0, 1.4, 12.8);
  g.fillRect(rx + 1.0, ty - 5.0, 1.4, 12.8);
  // Leather satchel strap + gold coin pouch at hip
  g.strokeStyle = '#5c3317';
  g.lineWidth = 2.0;
  g.beginPath();
  g.moveTo(rx - 6.6, ty - 7.2);
  g.lineTo(rx + 6.4, ty + 2.4);
  g.stroke();
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx + 7.6, ty + 3.2, 3.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#f59e0b';
  g.beginPath();
  g.arc(rx + 7.6, ty + 3.2, 2.7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fef08a';
  g.fillRect(rx + 6.4, ty + 2.0, 1.6, 1.4);

  // Head + Peaked Dockmaster Cap + Warm Grin
  const hy = ty - 13.0;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx, hy, 5.7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e6b894';
  g.beginPath();
  g.arc(rx, hy, 4.7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#f5d2b5';
  g.beginPath();
  g.arc(rx - 1.2, hy - 0.8, 2.5, 0, Math.PI * 2);
  g.fill();
  // Eyes & mustache
  g.fillStyle = '#1e293b';
  g.fillRect(rx - 2.6, hy - 0.8, 1.4, 1.4);
  g.fillRect(rx + 1.3, hy - 0.8, 1.4, 1.4);
  g.fillStyle = '#6b3e26';
  g.fillRect(rx - 2.6, hy + 1.4, 5.2, 1.4);
  // Peaked harbor cap with brass emblem
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 7.4, hy - 1.8);
  g.lineTo(rx - 5.2, hy - 7.0);
  g.lineTo(rx + 5.6, hy - 6.6);
  g.lineTo(rx + 8.0, hy - 1.8);
  g.closePath();
  g.fill();
  g.fillStyle = '#9f1239';
  g.beginPath();
  g.moveTo(rx - 6.2, hy - 2.2);
  g.lineTo(rx - 4.4, hy - 6.0);
  g.lineTo(rx + 4.8, hy - 5.7);
  g.lineTo(rx + 6.4, hy - 2.2);
  g.closePath();
  g.fill();
  g.fillStyle = '#291c18';
  g.fillRect(rx - 6.8, hy - 2.6, 13.6, 1.6);
  g.fillStyle = '#fbbf24';
  g.fillRect(rx - 1.4, hy - 5.0, 2.8, 1.8);

  // Right hand holding swinging Brass Balance Scale
  const sx = rx + 12.2;
  const sy = ty - 6.5;
  g.strokeStyle = '#d97706';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(rx + 6.8, ty - 4.4);
  g.lineTo(sx, sy);
  g.stroke();
  g.save();
  g.translate(sx, sy);
  g.rotate(scaleTilt);
  g.strokeStyle = '#fbbf24';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-5.2, 0);
  g.lineTo(5.2, 0);
  g.stroke();
  // Two hanging gold pans
  for (const ps of [-5.2, 5.2]) {
    g.strokeStyle = '#fde68a';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(ps, 0);
    g.lineTo(ps - 1.8, 5.5);
    g.moveTo(ps, 0);
    g.lineTo(ps + 1.8, 5.5);
    g.stroke();
    g.fillStyle = '#f59e0b';
    g.beginPath();
    g.arc(ps, 5.6, 2.5, 0, Math.PI);
    g.fill();
  }
  g.restore();
}

/* ============================================================================
   4. APOTHECARY VEX (apothecary) — Glass Reagent Tank, Brass Goggles & Flask
   ============================================================================ */
function drawApothecary(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const breath = Math.sin(t * 2.5 + 2.1) * 0.7;
  const flaskBob = Math.sin(t * 3.4) * 1.3;

  drawGroundShadow(g, rx, ry, 12.5, 0, 0.5);
  drawPedestalRing(g, rx, ry, 14.5, '#4ade80', 0.28, t);

  // Pressurized Emerald Glass Reagent Tank strapped behind left shoulder
  const ty = ry - 11.4 + breath;
  const tx = rx - 10.6;
  const tankTop = ty - 12.5;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.roundRect(tx - 4.2, tankTop, 8.4, 18.0, 3.6);
  g.fill();
  g.fillStyle = '#064e3b';
  g.beginPath();
  g.roundRect(tx - 3.2, tankTop + 1.2, 6.4, 15.6, 2.8);
  g.fill();
  // Glowing bubbling emerald liquid inside tank
  g.fillStyle = '#22c55e';
  g.beginPath();
  g.roundRect(tx - 2.6, tankTop + 5.0, 5.2, 11.0, 2.0);
  g.fill();
  g.fillStyle = '#86efac';
  g.fillRect(tx - 2.0, tankTop + 5.6, 1.8, 9.4);
  // Animated rising bubbles inside tank
  const b1 = ((t * 14) % 9);
  const b2 = ((t * 14 + 4.5) % 9);
  g.fillStyle = '#ecfdf5';
  g.beginPath();
  g.arc(tx + 0.5, tankTop + 14.8 - b1, 1.1, 0, Math.PI * 2);
  g.arc(tx - 0.8, tankTop + 14.8 - b2, 0.9, 0, Math.PI * 2);
  g.fill();
  // Brass caps & copper tube
  g.fillStyle = '#d97706';
  g.fillRect(tx - 3.6, tankTop + 0.6, 7.2, 2.2);
  g.fillRect(tx - 3.6, tankTop + 15.2, 7.2, 2.2);
  g.strokeStyle = '#b45309';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(tx + 1.5, tankTop + 1.0);
  g.quadraticCurveTo(rx - 4, tankTop - 3, rx - 3, ty - 7.5);
  g.stroke();

  drawBoots(g, rx, ry, 3.8, '#292524', '#57534e');

  // Moss-emerald oiled rain-duster coat with potion bandolier
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 8.2, ty - 8.4);
  g.lineTo(rx + 8.2, ty - 8.4);
  g.lineTo(rx + 9.4, ry - 1.5);
  g.lineTo(rx - 9.4, ry - 1.5);
  g.closePath();
  g.fill();
  g.fillStyle = '#14532d';
  g.beginPath();
  g.moveTo(rx - 7.0, ty - 7.5);
  g.lineTo(rx + 7.0, ty - 7.5);
  g.lineTo(rx + 8.2, ry - 2.3);
  g.lineTo(rx - 8.2, ry - 2.3);
  g.closePath();
  g.fill();
  g.fillStyle = '#1f7a4c';
  g.beginPath();
  g.moveTo(rx - 6.8, ty - 7.2);
  g.lineTo(rx - 0.8, ty - 7.2);
  g.lineTo(rx - 1.4, ry - 2.6);
  g.lineTo(rx - 7.8, ry - 2.6);
  g.closePath();
  g.fill();
  // Mini glass phials across chest belt
  g.fillStyle = '#451a03';
  g.fillRect(rx - 6.8, ty - 1.2, 13.6, 2.4);
  const phialCols = ['#ff5d6c', '#38bdf8', '#fde047', '#4ade80'];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = phialCols[i];
    g.fillRect(rx - 5.2 + i * 3.1, ty - 2.4, 2.0, 3.6);
  }

  // Head + Slouch Wide-Brim Alchemist Hat + Mismatched Brass Goggles!
  const hy = ty - 13.0;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx, hy, 5.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#cad9c3';
  g.beginPath();
  g.arc(rx, hy, 4.5, 0, Math.PI * 2);
  g.fill();
  // Slouch leather wide-brim hat
  g.fillStyle = '#090d16';
  g.beginPath();
  g.ellipse(rx, hy - 3.2, 10.6, 3.4, -0.08, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(rx - 6.6, hy - 3.2);
  g.lineTo(rx - 1.2, hy - 11.4);
  g.lineTo(rx + 6.4, hy - 3.2);
  g.closePath();
  g.fill();
  g.fillStyle = '#5c3c24';
  g.beginPath();
  g.ellipse(rx, hy - 3.3, 9.4, 2.5, -0.08, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#7c5334';
  g.beginPath();
  g.moveTo(rx - 5.5, hy - 3.4);
  g.lineTo(rx - 1.0, hy - 10.2);
  g.lineTo(rx + 5.2, hy - 3.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#d97706';
  g.fillRect(rx - 5.2, hy - 4.4, 10.4, 1.4);

  // Dual Brass Goggles (left amber, right glowing emerald)
  g.fillStyle = '#090d16';
  g.fillRect(rx - 5.2, hy - 1.8, 10.4, 4.0);
  g.fillStyle = '#d97706';
  g.beginPath();
  g.arc(rx - 2.4, hy + 0.2, 2.3, 0, Math.PI * 2);
  g.arc(rx + 2.4, hy + 0.2, 2.3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fde047';
  g.beginPath();
  g.arc(rx - 2.4, hy + 0.2, 1.4, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#4ade80';
  g.beginPath();
  g.arc(rx + 2.4, hy + 0.2, 1.4, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffffff';
  g.fillRect(rx - 3.1, hy - 0.5, 0.8, 0.8);
  g.fillRect(rx + 1.7, hy - 0.5, 0.8, 0.8);

  // Held Bubbling Distillation Flask & Rising Alchemical Vapor
  const fx = rx + 11.4;
  const fy = ty - 2.6 + flaskBob;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(fx, fy + 1.5, 4.8, 0, Math.PI * 2);
  g.fill();
  g.fillRect(fx - 2.0, fy - 5.2, 4.0, 4.2);
  g.fillStyle = '#e11d48';
  g.beginPath();
  g.arc(fx, fy + 1.5, 3.7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fb7185';
  g.beginPath();
  g.arc(fx - 1.1, fy + 0.6, 1.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e2e8f0';
  g.fillRect(fx - 1.1, fy - 4.4, 2.2, 2.8);
  // Rising emerald vapor bubbles
  for (let i = 0; i < 3; i++) {
    const vp = (t * 1.8 + i * 0.33) % 1;
    g.fillStyle = i % 2 === 0 ? '#4ade80' : '#bef264';
    g.globalAlpha = (1 - vp) * 0.85;
    g.beginPath();
    g.arc(fx + Math.sin(t * 4 + i * 2) * 2.2, fy - 6 - vp * 11, 1.4 - vp * 0.6, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

/* ============================================================================
   5. ORIN STAR-CHART (cartographer) — Rotating Brass Astrolabe Halo, Tricorn & Spyglass
   ============================================================================ */
function drawCartographer(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const breath = Math.sin(t * 2.0 + 0.4) * 0.7;
  const ty = ry - 11.8 + breath;
  const hy = ty - 13.4;

  drawGroundShadow(g, rx, ry, 12.2, 0, 0.5);
  drawPedestalRing(g, rx, ry, 15.0, '#38bdf8', 0.28, t);

  // Rotating Twin-Ring Brass Astrolabe Halo behind shoulders!
  g.save();
  g.translate(rx, hy + 2.5);
  g.strokeStyle = 'rgba(242, 193, 78, 0.82)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.ellipse(0, 0, 14.5, 11.0, t * 0.45, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(96, 165, 250, 0.72)';
  g.lineWidth = 1.15;
  g.beginPath();
  g.ellipse(0, 0, 11.2, 14.0, -t * 0.62, 0, Math.PI * 2);
  g.stroke();
  // Star nodes on outer ring
  for (let i = 0; i < 4; i++) {
    const a = t * 0.45 + (i * Math.PI) / 2;
    const sx = Math.cos(a) * 14.5;
    const sy = Math.sin(a) * 11.0;
    g.fillStyle = i % 2 === 0 ? '#fef08a' : '#7fe0ff';
    g.beginPath();
    g.arc(sx, sy, 1.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  drawBoots(g, rx, ry, 4.0, '#1e293b', '#475569');

  // Deep Navy Admiral's Greatcoat with Gold Epaulets & Star-Chart Sash
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 9.2, ty - 8.8);
  g.lineTo(rx + 9.2, ty - 8.8);
  g.lineTo(rx + 10.6, ry - 1.2);
  g.lineTo(rx - 10.6, ry - 1.2);
  g.closePath();
  g.fill();
  g.fillStyle = '#172554';
  g.beginPath();
  g.moveTo(rx - 8.0, ty - 7.8);
  g.lineTo(rx + 8.0, ty - 7.8);
  g.lineTo(rx + 9.4, ry - 2.0);
  g.lineTo(rx - 9.4, ry - 2.0);
  g.closePath();
  g.fill();
  g.fillStyle = '#1e40af';
  g.beginPath();
  g.moveTo(rx - 7.8, ty - 7.5);
  g.lineTo(rx - 1.5, ty - 7.5);
  g.lineTo(rx - 2.2, ry - 2.2);
  g.lineTo(rx - 9.0, ry - 2.2);
  g.closePath();
  g.fill();
  // Gold epaulets & double-breasted brass buttons
  g.fillStyle = '#f2c14e';
  g.fillRect(rx - 8.6, ty - 8.2, 4.0, 2.2);
  g.fillRect(rx + 4.6, ty - 8.2, 4.0, 2.2);
  for (let i = 0; i < 3; i++) {
    g.fillRect(rx - 2.4, ty - 5.2 + i * 3.8, 1.4, 1.4);
    g.fillRect(rx + 1.0, ty - 5.2 + i * 3.8, 1.4, 1.4);
  }
  // Glowing star-chart scroll tucked in left arm
  g.fillStyle = '#090d16';
  g.fillRect(rx - 13.0, ty - 3.6, 5.4, 10.6);
  g.fillStyle = '#fef3c7';
  g.fillRect(rx - 12.1, ty - 2.8, 3.6, 9.0);
  g.fillStyle = '#38bdf8';
  g.fillRect(rx - 11.4, ty - 1.2, 2.2, 1.0);
  g.fillRect(rx - 11.4, ty + 1.4, 2.2, 1.0);

  // Head + Sailor Beard + Gold-Trimmed Tricorn Hat
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx, hy, 5.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e5be9e';
  g.beginPath();
  g.arc(rx, hy, 4.6, 0, Math.PI * 2);
  g.fill();
  // Trimmed salt-and-pepper beard
  g.fillStyle = '#475569';
  g.beginPath();
  g.moveTo(rx - 4.0, hy + 1.2);
  g.lineTo(rx + 4.0, hy + 1.2);
  g.lineTo(rx + 2.4, hy + 5.2);
  g.lineTo(rx - 2.4, hy + 5.2);
  g.closePath();
  g.fill();
  // Eyes
  g.fillStyle = '#0f172a';
  g.fillRect(rx - 2.5, hy - 0.8, 1.4, 1.3);
  g.fillRect(rx + 1.2, hy - 0.8, 1.4, 1.3);
  // Dramatic Tricorn Hat with gold trim
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 10.5, hy - 2.0);
  g.lineTo(rx - 4.8, hy - 9.2);
  g.lineTo(rx + 4.8, hy - 9.2);
  g.lineTo(rx + 10.5, hy - 2.0);
  g.lineTo(rx, hy - 0.2);
  g.closePath();
  g.fill();
  g.fillStyle = '#1e293b';
  g.beginPath();
  g.moveTo(rx - 9.0, hy - 2.4);
  g.lineTo(rx - 4.0, hy - 8.1);
  g.lineTo(rx + 4.0, hy - 8.1);
  g.lineTo(rx + 9.0, hy - 2.4);
  g.lineTo(rx, hy - 1.0);
  g.closePath();
  g.fill();
  g.strokeStyle = '#f2c14e';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(rx - 8.6, hy - 2.4);
  g.lineTo(rx, hy - 1.1);
  g.lineTo(rx + 8.6, hy - 2.4);
  g.stroke();

  // Right: Telescoping Brass Spyglass
  const spyBob = Math.sin(t * 2.2) * 0.08;
  g.save();
  g.translate(rx + 6.5, ty - 4.0);
  g.rotate(-0.28 + spyBob);
  g.fillStyle = '#090d16';
  g.fillRect(0, -2.5, 11.2, 5.0);
  g.fillStyle = '#d97706';
  g.fillRect(0.8, -1.7, 9.6, 3.4);
  g.fillStyle = '#fef08a';
  g.fillRect(1.2, -1.5, 8.8, 1.2);
  g.fillStyle = '#7fe0ff';
  g.fillRect(9.2, -1.5, 1.4, 3.0);
  g.restore();
}

/* ============================================================================
   6. WARDEN KAELEN (classmaster) — Silver Plate, Crimson Mantle & Planted Greatsword
   ============================================================================ */
function drawClassMaster(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const breath = Math.sin(t * 1.9 + 0.5) * 0.6;
  const capeSway = Math.sin(t * 2.4) * 2.0;
  const ty = ry - 12.2 + breath;
  const hy = ty - 14.0;

  drawGroundShadow(g, rx, ry, 14.0, 0, 0.56);
  drawPedestalRing(g, rx, ry, 16.0, '#f2c14e', 0.28, t);

  // Sweeping Crimson War-Mantle behind armor
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 10.5, ty - 9.0);
  g.lineTo(rx + 10.5, ty - 9.0);
  g.lineTo(rx + 13.5 + capeSway, ry - 0.5);
  g.lineTo(rx - 13.5 + capeSway, ry - 0.5);
  g.closePath();
  g.fill();
  g.fillStyle = '#7f1d1d';
  g.beginPath();
  g.moveTo(rx - 9.4, ty - 8.2);
  g.lineTo(rx + 9.4, ty - 8.2);
  g.lineTo(rx + 12.2 + capeSway, ry - 1.4);
  g.lineTo(rx - 12.2 + capeSway, ry - 1.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#b91c1c';
  g.beginPath();
  g.moveTo(rx - 9.0, ty - 8.0);
  g.lineTo(rx - 2.0, ty - 8.0);
  g.lineTo(rx - 4.0 + capeSway, ry - 1.8);
  g.lineTo(rx - 11.4 + capeSway, ry - 1.8);
  g.closePath();
  g.fill();

  drawBoots(g, rx, ry, 4.4, '#475569', '#cbd5e1');

  // Fluted Burnished Silver Plate Armor & Pauldrons
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 8.6, ty - 9.2);
  g.lineTo(rx + 8.6, ty - 9.2);
  g.lineTo(rx + 7.2, ry - 2.4);
  g.lineTo(rx - 7.2, ry - 2.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#64748b';
  g.beginPath();
  g.moveTo(rx - 7.6, ty - 8.2);
  g.lineTo(rx + 7.6, ty - 8.2);
  g.lineTo(rx + 6.2, ry - 3.2);
  g.lineTo(rx - 6.2, ry - 3.2);
  g.closePath();
  g.fill();
  g.fillStyle = '#cbd5e1';
  g.beginPath();
  g.moveTo(rx - 7.2, ty - 8.0);
  g.lineTo(rx - 0.5, ty - 8.0);
  g.lineTo(rx - 1.0, ty + 2.5);
  g.lineTo(rx - 6.6, ty + 2.5);
  g.closePath();
  g.fill();
  // Gilded Trial Lion Crest Tabard
  g.fillStyle = '#f2c14e';
  g.fillRect(rx - 2.2, ty - 6.8, 4.4, 15.2);
  g.fillStyle = '#fef08a';
  g.fillRect(rx - 1.4, ty - 6.2, 1.8, 13.8);
  // Broad Layered Steel Pauldrons
  for (const s of [-1, 1]) {
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(rx + s * 8.4, ty - 6.5, 4.6, 3.8, s * 0.25, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = s < 0 ? '#cbd5e1' : '#64748b';
    g.beginPath();
    g.ellipse(rx + s * 8.4, ty - 6.6, 3.6, 2.8, s * 0.25, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f2c14e';
    g.fillRect(rx + s * 8.4 - 2.0, ty - 7.2, 4.0, 1.0);
  }

  // Veteran Head + White Swept Hair + Trimmed White Beard
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx, hy, 5.7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#dfb99c';
  g.beginPath();
  g.arc(rx, hy, 4.7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#f1f5f9';
  g.beginPath();
  g.arc(rx, hy - 1.4, 4.9, Math.PI * 1.0, Math.PI * 2.0);
  g.fill();
  // Veteran white beard
  g.beginPath();
  g.moveTo(rx - 4.2, hy + 1.0);
  g.lineTo(rx + 4.2, hy + 1.0);
  g.lineTo(rx + 2.2, hy + 5.8);
  g.lineTo(rx, hy + 6.6);
  g.lineTo(rx - 2.2, hy + 5.8);
  g.closePath();
  g.fill();
  // Steel brow scar & piercing gold eyes
  g.fillStyle = '#991b1b';
  g.fillRect(rx + 1.4, hy - 2.4, 1.0, 2.8);
  g.fillStyle = '#1e293b';
  g.fillRect(rx - 2.6, hy - 0.8, 1.5, 1.2);
  g.fillRect(rx + 1.2, hy - 0.8, 1.5, 1.2);

  // Monumental Planted Runed Silver Greatsword to his right!
  const sx = rx + 11.4;
  g.fillStyle = '#090d16';
  g.fillRect(sx - 2.6, ty - 16.5, 5.2, 29.5);
  g.fillRect(sx - 6.8, ty - 11.8, 13.6, 3.8);
  // Blade with metallic bevel & glowing golden Trial rune pulse
  g.fillStyle = '#cbd5e1';
  g.fillRect(sx - 1.7, ty - 8.5, 3.4, 20.6);
  g.fillStyle = '#f8fafc';
  g.fillRect(sx - 1.7, ty - 8.5, 1.5, 20.6);
  const pulse = 0.55 + Math.sin(t * 3.2) * 0.35;
  g.fillStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
  g.fillRect(sx - 0.5, ty - 7.0, 1.0, 14.5);
  // Gilded crossguard & pommel
  g.fillStyle = '#f2c14e';
  g.fillRect(sx - 5.8, ty - 11.0, 11.6, 2.2);
  g.fillStyle = '#7f1d1d';
  g.fillRect(sx - 1.2, ty - 15.6, 2.4, 4.6);
  g.fillStyle = '#fef08a';
  g.beginPath();
  g.arc(sx, ty - 16.4, 2.0, 0, Math.PI * 2);
  g.fill();
}

/* ============================================================================
   7. SISTER VESSA (vessa) — Hooded Sea-Green Shelter Cloak & Storm-Lantern Crook
   ============================================================================ */
function drawVessa(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const breath = Math.sin(t * 1.9 + 1.7) * 0.65;
  const lanternSwing = Math.sin(t * 2.2) * 0.14;
  const ty = ry - 11.6 + breath;
  const hy = ty - 13.0;

  drawGroundShadow(g, rx, ry, 11.8, 0, 0.48);
  drawPedestalRing(g, rx, ry, 14.2, '#7ad1a4', 0.28, t);

  // Flowing Sea-Green Oilcloth Shelter Cloak + Embroidered Silver Stole
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 7.8, ty - 8.8);
  g.lineTo(rx + 7.8, ty - 8.8);
  g.lineTo(rx + 10.6, ry + 0.5);
  g.lineTo(rx - 10.6, ry + 0.5);
  g.closePath();
  g.fill();
  g.fillStyle = '#1f5e4b';
  g.beginPath();
  g.moveTo(rx - 6.8, ty - 8.0);
  g.lineTo(rx + 6.8, ty - 8.0);
  g.lineTo(rx + 9.4, ry - 0.4);
  g.lineTo(rx - 9.4, ry - 0.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#2f856b';
  g.beginPath();
  g.moveTo(rx - 6.5, ty - 7.8);
  g.lineTo(rx - 1.0, ty - 7.8);
  g.lineTo(rx - 2.2, ry - 0.6);
  g.lineTo(rx - 8.6, ry - 0.6);
  g.closePath();
  g.fill();
  // Silver rain-drop sanctuary stole
  g.fillStyle = '#a7f3d0';
  g.fillRect(rx - 2.0, ty - 7.4, 4.0, 18.2);
  g.fillStyle = '#f8fafc';
  g.fillRect(rx - 0.7, ty - 5.2, 1.4, 13.4);

  // Deep Shelter Hood & Gentle Face
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx, hy - 8.6);
  g.lineTo(rx + 7.4, hy + 2.8);
  g.lineTo(rx - 7.4, hy + 2.8);
  g.closePath();
  g.fill();
  g.fillStyle = '#256d57';
  g.beginPath();
  g.moveTo(rx, hy - 7.4);
  g.lineTo(rx + 6.2, hy + 2.2);
  g.lineTo(rx - 6.2, hy + 2.2);
  g.closePath();
  g.fill();
  g.fillStyle = '#0f2922';
  g.beginPath();
  g.ellipse(rx, hy + 0.5, 4.4, 4.2, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#efd2bb';
  g.beginPath();
  g.arc(rx + 0.4, hy + 0.8, 3.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1f5e4b';
  g.fillRect(rx - 1.6, hy + 0.2, 1.3, 1.2);
  g.fillRect(rx + 1.4, hy + 0.2, 1.3, 1.2);

  // Curved Shepherd's Lantern Crook & Swinging Warm Storm-Lantern
  const cx = rx + 10.6;
  g.strokeStyle = '#090d16';
  g.lineWidth = 3.6;
  g.beginPath();
  g.moveTo(cx, ry + 0.5);
  g.lineTo(cx, ty - 16.5);
  g.arc(cx + 3.8, ty - 16.5, 3.8, Math.PI, 0, false);
  g.stroke();
  g.strokeStyle = '#6b4c35';
  g.lineWidth = 2.0;
  g.beginPath();
  g.moveTo(cx, ry);
  g.lineTo(cx, ty - 16.5);
  g.arc(cx + 3.8, ty - 16.5, 3.8, Math.PI, 0, false);
  g.stroke();

  // Hanging glowing storm-lantern
  g.save();
  g.translate(cx + 7.5, ty - 16.2);
  g.rotate(lanternSwing);
  const glowR = 11 + Math.sin(t * 4.2) * 1.4;
  g.fillStyle = 'rgba(255, 224, 102, 0.22)';
  g.beginPath();
  g.arc(0, 6.5, glowR, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#090d16';
  g.fillRect(-3.6, 1.8, 7.2, 9.2);
  g.fillStyle = '#475569';
  g.fillRect(-3.0, 2.0, 6.0, 1.8);
  g.fillRect(-3.0, 9.2, 6.0, 1.6);
  g.fillStyle = '#f59e0b';
  g.fillRect(-2.4, 3.8, 4.8, 5.4);
  g.fillStyle = '#fef9c3';
  g.fillRect(-1.4, 4.4, 2.8, 4.0);
  g.restore();
}

/* ============================================================================
   8. CALE AURON (cale) — Rival Gleaner, Asymmetric Poncho, Bandolier & Hook-Blade
   ============================================================================ */
function drawCale(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const breath = Math.sin(t * 2.6 + 0.3) * 0.7;
  const scarfWave = Math.sin(t * 4.2) * 1.8;
  const ty = ry - 11.4 + breath;
  const hy = ty - 13.0;

  drawGroundShadow(g, rx, ry, 11.6, 0, 0.5);
  drawPedestalRing(g, rx, ry, 14.0, '#ff9a47', 0.25, t);
  drawBoots(g, rx, ry, 4.4, '#3a2419', '#6e4733');

  // Lean scouting leather tunic + asymmetric weathered copper half-poncho
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 8.4, ty - 8.4);
  g.lineTo(rx + 8.4, ty - 8.4);
  g.lineTo(rx + 7.6, ry - 2.0);
  g.lineTo(rx - 8.8, ry - 2.0);
  g.closePath();
  g.fill();
  g.fillStyle = '#334155';
  g.fillRect(rx - 6.6, ty - 7.4, 13.2, 16.0);
  // Asymmetric burnt-umber scouting poncho draped over left shoulder
  g.fillStyle = '#9a3412';
  g.beginPath();
  g.moveTo(rx - 7.8, ty - 8.0);
  g.lineTo(rx + 5.6, ty - 7.6);
  g.lineTo(rx + 1.8, ty + 3.2);
  g.lineTo(rx - 8.4, ty + 6.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#c2410c';
  g.beginPath();
  g.moveTo(rx - 7.4, ty - 7.6);
  g.lineTo(rx - 0.5, ty - 7.4);
  g.lineTo(rx - 3.2, ty + 4.4);
  g.lineTo(rx - 8.0, ty + 5.8);
  g.closePath();
  g.fill();
  // Crossed bandolier with rain vials & brass compass
  g.strokeStyle = '#451a03';
  g.lineWidth = 2.0;
  g.beginPath();
  g.moveTo(rx + 6.6, ty - 7.2);
  g.lineTo(rx - 6.2, ty + 4.0);
  g.stroke();
  g.fillStyle = '#38bdf8';
  g.fillRect(rx + 1.8, ty - 4.4, 1.8, 2.6);
  g.fillStyle = '#ffe066';
  g.beginPath();
  g.arc(rx - 3.2, ty + 1.8, 2.0, 0, Math.PI * 2);
  g.fill();
  // Wind-swept scarf tail
  g.strokeStyle = '#ea580c';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(rx - 4.5, ty - 8.2);
  g.quadraticCurveTo(rx - 10.5, ty - 7.5 + scarfWave, rx - 13.2, ty - 2.6 + scarfWave);
  g.stroke();

  // Head + Ruffled Dark Hair + Rakish Grin
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx, hy, 5.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e0b08a';
  g.beginPath();
  g.arc(rx, hy, 4.5, 0, Math.PI * 2);
  g.fill();
  // Spiky windswept dark hair
  g.fillStyle = '#1e293b';
  g.beginPath();
  g.moveTo(rx - 5.2, hy - 0.8);
  g.lineTo(rx - 6.4, hy - 5.4);
  g.lineTo(rx - 2.0, hy - 4.2);
  g.lineTo(rx + 0.8, hy - 7.2);
  g.lineTo(rx + 3.4, hy - 4.4);
  g.lineTo(rx + 6.4, hy - 5.0);
  g.lineTo(rx + 4.8, hy - 0.8);
  g.closePath();
  g.fill();
  g.fillStyle = '#0f172a';
  g.fillRect(rx - 2.5, hy - 0.5, 1.4, 1.2);
  g.fillRect(rx + 1.2, hy - 0.5, 1.4, 1.2);
  g.fillStyle = '#fef3c7';
  g.fillRect(rx - 1.2, hy + 1.8, 2.8, 1.0);

  // Hooked Gleaner Storm-Blade resting casually over right shoulder
  const bladeBob = Math.sin(t * 2.6) * 0.06;
  g.save();
  g.translate(rx + 7.2, ty - 5.8);
  g.rotate(0.45 + bladeBob);
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(-2.0, 5.0);
  g.lineTo(-2.2, -16.5);
  g.lineTo(3.8, -19.5);
  g.lineTo(2.4, -12.0);
  g.lineTo(2.2, 5.0);
  g.closePath();
  g.fill();
  g.fillStyle = '#94a3b8';
  g.beginPath();
  g.moveTo(-1.1, 2.0);
  g.lineTo(-1.3, -15.4);
  g.lineTo(2.6, -17.8);
  g.lineTo(1.5, -11.6);
  g.lineTo(1.3, 2.0);
  g.closePath();
  g.fill();
  g.fillStyle = '#f8fafc';
  g.fillRect(-1.1, -15.0, 1.1, 16.0);
  g.fillStyle = '#f59e0b';
  g.fillRect(-3.2, 1.4, 6.4, 1.8);
  g.restore();
}

/* ============================================================================
   9. MAREN, SPIRIT BROKER (spirit_broker) — Levitating Mask Medium & 3 Orbiting Seals
   ============================================================================ */
function drawSpiritBroker(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const hover = 6.2 + Math.sin(t * 2.5) * 2.4;
  const ty = ry - 11.0 - hover;
  const hy = ty - 13.4;

  // Ground shadow shrinks with hover height + pulsing spectral floor sigil
  drawGroundShadow(g, rx, ry, 11.2, hover, 0.42);
  drawPedestalRing(g, rx, ry, 15.5, '#9bf2ea', 0.36, t);
  g.save();
  g.strokeStyle = 'rgba(192, 132, 252, 0.36)';
  g.lineWidth = 1.0;
  g.beginPath();
  g.ellipse(rx, ry + 1.2, 9.8, 9.8 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();

  const drawSeal = (ang: number) => {
    const sx = rx + Math.cos(ang) * 16.2;
    const sy = ty - 3.5 + Math.sin(ang) * 6.4;
    const tilt = Math.cos(ang) * 0.18;
    g.save();
    g.translate(sx, sy);
    g.rotate(tilt);
    g.fillStyle = '#090d16';
    g.fillRect(-3.1, -6.2, 6.2, 12.4);
    g.fillStyle = '#fef3c7';
    g.fillRect(-2.3, -5.4, 4.6, 10.8);
    g.fillStyle = '#e11d48';
    g.fillRect(-0.7, -3.8, 1.4, 7.6);
    g.fillRect(-1.7, -1.8, 3.4, 1.2);
    g.restore();
  };

  // Back-orbiting paper soul seals (sin(a) < 0)
  for (let i = 0; i < 3; i++) {
    const a = t * 1.75 + (i * Math.PI * 2) / 3;
    if (Math.sin(a) < 0) drawSeal(a);
  }

  // Flowing tattered abyssal-teal & midnight-violet spirit vestments (no feet!)
  const sway = Math.sin(t * 3.1) * 1.8;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 8.6, ty - 8.8);
  g.lineTo(rx + 8.6, ty - 8.8);
  g.lineTo(rx + 10.8 + sway, ty + 11.8);
  g.lineTo(rx + 4.4 + sway * 0.7, ty + 8.4);
  g.lineTo(rx + sway * 0.8, ty + 14.2);
  g.lineTo(rx - 4.4 + sway * 0.7, ty + 8.4);
  g.lineTo(rx - 10.8 + sway, ty + 11.8);
  g.closePath();
  g.fill();
  g.fillStyle = '#164e63';
  g.beginPath();
  g.moveTo(rx - 7.4, ty - 7.8);
  g.lineTo(rx + 7.4, ty - 7.8);
  g.lineTo(rx + 9.4 + sway, ty + 10.4);
  g.lineTo(rx + 4.0 + sway * 0.7, ty + 7.2);
  g.lineTo(rx + sway * 0.8, ty + 12.6);
  g.lineTo(rx - 4.0 + sway * 0.7, ty + 7.2);
  g.lineTo(rx - 9.4 + sway, ty + 10.4);
  g.closePath();
  g.fill();
  // Spectral violet stole & glowing teal core sash
  g.fillStyle = '#6b21a8';
  g.fillRect(rx - 3.6, ty - 7.4, 7.2, 16.0);
  g.fillStyle = '#9bf2ea';
  g.fillRect(rx - 1.5, ty - 6.8, 3.0, 14.5);

  // Hooded Head + Cracked Porcelain Noh Spirit Mask
  g.fillStyle = '#090d16';
  g.beginPath();
  g.ellipse(rx, hy, 6.8, 7.2, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1e1b4b';
  g.beginPath();
  g.ellipse(rx, hy, 5.8, 6.2, 0, 0, Math.PI * 2);
  g.fill();
  // Porcelain mask
  g.fillStyle = '#ecfeff';
  g.beginPath();
  g.ellipse(rx, hy + 0.6, 4.4, 4.9, 0, 0, Math.PI * 2);
  g.fill();
  // Hairline crack + mismatched glowing cyan & violet eyes
  g.strokeStyle = '#64748b';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(rx + 1.8, hy - 3.6);
  g.lineTo(rx + 0.6, hy - 1.4);
  g.lineTo(rx + 1.6, hy + 0.4);
  g.stroke();
  g.fillStyle = '#2dd4bf';
  g.fillRect(rx - 2.8, hy - 0.4, 2.0, 1.4);
  g.fillStyle = '#c084fc';
  g.fillRect(rx + 0.8, hy - 0.4, 2.0, 1.4);
  // Crimson forehead spirit dot
  g.fillStyle = '#f43f5e';
  g.beginPath();
  g.arc(rx, hy - 2.4, 1.0, 0, Math.PI * 2);
  g.fill();

  // Front-orbiting paper soul seals (sin(a) >= 0)
  for (let i = 0; i < 3; i++) {
    const a = t * 1.75 + (i * Math.PI * 2) / 3;
    if (Math.sin(a) >= 0) drawSeal(a);
  }
}

/* ============================================================================
   10. BROKER VAELIS (vaelis / endgame merchant) — Gilded Mask & Void-Gold Cube
   ============================================================================ */
function drawBrokerVaelis(g: CanvasRenderingContext2D, rx: number, ry: number, t: number): void {
  const breath = Math.sin(t * 2.0) * 0.7;
  const cubeBob = Math.sin(t * 3.2) * 2.2;
  const ty = ry - 12.2 + breath;
  const hy = ty - 13.8;

  drawGroundShadow(g, rx, ry, 13.2, 0, 0.54);
  drawPedestalRing(g, rx, ry, 15.8, '#fbbf24', 0.34, t);

  // Opulent Obsidian-Velvet & Gold-Trimmed Merchant Mantle
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 9.8, ty - 9.5);
  g.lineTo(rx + 9.8, ty - 9.5);
  g.lineTo(rx + 11.4, ry + 0.4);
  g.lineTo(rx - 11.4, ry + 0.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#181326';
  g.beginPath();
  g.moveTo(rx - 8.6, ty - 8.5);
  g.lineTo(rx + 8.6, ty - 8.5);
  g.lineTo(rx + 10.2, ry - 0.4);
  g.lineTo(rx - 10.2, ry - 0.4);
  g.closePath();
  g.fill();
  // Gilded lapels & ornate constellation stole
  g.strokeStyle = '#fbbf24';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(rx - 8.2, ty - 8.2);
  g.lineTo(rx - 2.2, ty + 4.5);
  g.moveTo(rx + 8.2, ty - 8.2);
  g.lineTo(rx + 2.2, ty + 4.5);
  g.stroke();
  g.fillStyle = '#d97706';
  g.fillRect(rx - 2.0, ty - 6.0, 4.0, 16.5);
  g.fillStyle = '#fef08a';
  g.fillRect(rx - 0.9, ty - 5.2, 1.8, 15.0);

  // High Winged Gold Collar + Horned Gilded Filigree Mask
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 11.0, hy - 4.0);
  g.lineTo(rx - 5.5, hy + 2.0);
  g.lineTo(rx + 5.5, hy + 2.0);
  g.lineTo(rx + 11.0, hy - 4.0);
  g.lineTo(rx + 8.8, ty - 7.5);
  g.lineTo(rx - 8.8, ty - 7.5);
  g.closePath();
  g.fill();
  g.fillStyle = '#b45309';
  g.beginPath();
  g.moveTo(rx - 9.6, hy - 3.2);
  g.lineTo(rx, hy + 1.8);
  g.lineTo(rx + 9.6, hy - 3.2);
  g.lineTo(rx + 7.6, ty - 7.8);
  g.lineTo(rx - 7.6, ty - 7.8);
  g.closePath();
  g.fill();
  // Horned Golden Visor Mask
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx - 5.2, hy - 3.0);
  g.lineTo(rx - 7.2, hy - 9.6);
  g.lineTo(rx - 2.2, hy - 5.2);
  g.lineTo(rx + 2.2, hy - 5.2);
  g.lineTo(rx + 7.2, hy - 9.6);
  g.lineTo(rx + 5.2, hy - 3.0);
  g.arc(rx, hy, 5.4, 0, Math.PI);
  g.closePath();
  g.fill();
  g.fillStyle = '#fbbf24';
  g.beginPath();
  g.moveTo(rx - 4.2, hy - 2.6);
  g.lineTo(rx - 5.8, hy - 8.2);
  g.lineTo(rx - 1.8, hy - 4.4);
  g.lineTo(rx + 1.8, hy - 4.4);
  g.lineTo(rx + 5.8, hy - 8.2);
  g.lineTo(rx + 4.2, hy - 2.6);
  g.arc(rx, hy, 4.4, 0, Math.PI);
  g.closePath();
  g.fill();
  g.fillStyle = '#c084fc';
  g.fillRect(rx - 2.8, hy - 0.6, 2.0, 1.3);
  g.fillRect(rx + 0.8, hy - 0.6, 2.0, 1.3);

  // Floating Void-Gold Relic Cube above right palm
  const qx = rx + 13.0;
  const qy = ty - 9.0 + cubeBob;
  g.save();
  g.translate(qx, qy);
  g.rotate(t * 1.1);
  g.fillStyle = '#090d16';
  g.fillRect(-5.0, -5.0, 10.0, 10.0);
  g.fillStyle = '#4c1d95';
  g.fillRect(-4.0, -4.0, 8.0, 8.0);
  g.strokeStyle = '#fef08a';
  g.lineWidth = 1.3;
  g.strokeRect(-4.0, -4.0, 8.0, 8.0);
  g.fillStyle = '#fde047';
  g.fillRect(-1.4, -1.4, 2.8, 2.8);
  g.restore();
}

/* ============================================================================
   11. CISTERN VOW SHRINE MONUMENT (Architectural Stele & Rain Basin — Not a Human)
   ============================================================================ */
export function drawIsoVowShrine(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  unlocked: boolean,
  accentColor = '#f472b6'
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const pulse = unlocked ? 0.72 + Math.sin(t * 2.8) * 0.24 : 0.34;
  drawGroundShadow(g, rx, ry + 1, 21.5, 2.5, 0.58);
  g.save();

  // 1. Floor ambient light pool & engraved concentric compass ring
  if (unlocked) {
    const fg = g.createRadialGradient(rx, ry, 3, rx, ry, 34);
    fg.addColorStop(0, accentColor);
    fg.addColorStop(0.5, 'rgba(15, 23, 42, 0.14)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.24 + Math.sin(t * 2.5) * 0.08;
    g.fillStyle = fg;
    g.beginPath();
    g.ellipse(rx, ry, 34, 34 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }

  // 2. Stepped carved basalt & riveted Wright-brass dais plinth
  const baseGrad = g.createLinearGradient(rx - 19, ry - 4, rx + 19, ry + 7);
  baseGrad.addColorStop(0, '#475569');
  baseGrad.addColorStop(0.45, '#1e293b');
  baseGrad.addColorStop(1, '#090d16');
  g.fillStyle = baseGrad;
  g.beginPath();
  g.ellipse(rx, ry, 19.5, 19.5 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#090d16';
  g.lineWidth = 1.4;
  g.stroke();

  // Brass plinth collar with NW specular arc
  const daisGrad = g.createLinearGradient(rx - 16, ry - 8, rx + 16, ry + 2);
  daisGrad.addColorStop(0, '#64748b');
  daisGrad.addColorStop(0.38, '#334155');
  daisGrad.addColorStop(1, '#0f172a');
  g.fillStyle = daisGrad;
  g.beginPath();
  g.ellipse(rx, ry - 3.6, 16, 16 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = unlocked ? '#d4a84f' : '#64748b';
  g.lineWidth = 1.1;
  g.stroke();

  // Recessed rainwater mirror basin with animated concentric ripple & specular sheen
  const poolGrad = g.createRadialGradient(rx - 3, ry - 5, 1, rx, ry - 3.8, 12.8);
  if (unlocked) {
    poolGrad.addColorStop(0, '#e0f2fe');
    poolGrad.addColorStop(0.45, accentColor);
    poolGrad.addColorStop(1, '#0c1f30');
  } else {
    poolGrad.addColorStop(0, '#334155');
    poolGrad.addColorStop(0.6, '#1e293b');
    poolGrad.addColorStop(1, '#0b1120');
  }
  g.fillStyle = poolGrad;
  g.beginPath();
  g.ellipse(rx, ry - 3.8, 12.6, 12.6 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  // Animated rain-ripple ellipse
  const rip = (t * 0.65) % 1;
  g.strokeStyle = unlocked ? 'rgba(255,255,255,0.62)' : 'rgba(148,163,184,0.28)';
  g.globalAlpha = (1 - rip) * 0.6;
  g.lineWidth = 0.9;
  g.beginPath();
  g.ellipse(rx, ry - 3.8, 2 + rip * 10, (2 + rip * 10) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;

  // Basin rim corner brass buttress claws
  for (let i = -1; i <= 1; i += 2) {
    g.fillStyle = '#090d16';
    g.fillRect(rx + i * 11.5 - 2, ry - 8, 4, 6);
    g.fillStyle = '#c89b4b';
    g.fillRect(rx + i * 11.5 - 1.2, ry - 7.5, 2.4, 4.5);
    g.fillStyle = '#fef3c7';
    g.fillRect(rx + i * 11.5 - 1.0, ry - 7.2, 1.0, 2.0);
  }

  // 3. Sculpted Wright Obelisk Stele (3 faceted normal-lit planes + crevice AO + brass collar bands)
  // Dark outer ink silhouette
  g.fillStyle = '#080c14';
  g.beginPath();
  g.moveTo(rx, ry - 41);
  g.lineTo(rx + 9.4, ry - 29);
  g.lineTo(rx + 8.0, ry - 5);
  g.lineTo(rx - 8.0, ry - 5);
  g.lineTo(rx - 9.4, ry - 29);
  g.closePath();
  g.fill();

  // NW key-lit stone plane
  const nwG = g.createLinearGradient(rx - 8, ry - 39, rx, ry - 6);
  nwG.addColorStop(0, '#94a3b8');
  nwG.addColorStop(0.5, '#64748b');
  nwG.addColorStop(1, '#334155');
  g.fillStyle = nwG;
  g.beginPath();
  g.moveTo(rx, ry - 39);
  g.lineTo(rx - 7.8, ry - 28.5);
  g.lineTo(rx - 6.5, ry - 6);
  g.lineTo(rx, ry - 6);
  g.closePath();
  g.fill();

  // SE shadowed stone plane with subtle cool Fresnel rim edge
  const seG = g.createLinearGradient(rx, ry - 39, rx + 8, ry - 6);
  seG.addColorStop(0, '#475569');
  seG.addColorStop(0.65, '#1e293b');
  seG.addColorStop(1, '#0f172a');
  g.fillStyle = seG;
  g.beginPath();
  g.moveTo(rx, ry - 39);
  g.lineTo(rx + 7.8, ry - 28.5);
  g.lineTo(rx + 6.5, ry - 6);
  g.lineTo(rx, ry - 6);
  g.closePath();
  g.fill();

  // Procedural stone fracture & wear micro-lines (crevice AO)
  g.strokeStyle = 'rgba(2, 6, 14, 0.45)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(rx - 6.5, ry - 15); g.lineTo(rx - 2, ry - 14.2);
  g.moveTo(rx + 1.5, ry - 21); g.lineTo(rx + 6.8, ry - 20.4);
  g.moveTo(rx - 5.5, ry - 24); g.lineTo(rx - 2.4, ry - 23.2);
  g.stroke();

  // Beveled inlaid brass collar bands with specular catchlights
  [ry - 10, ry - 29.5].forEach((by) => {
    const bw = by < ry - 20 ? 15.6 : 13.8;
    const bg = g.createLinearGradient(rx - bw / 2, by, rx + bw / 2, by);
    bg.addColorStop(0, '#fde68a');
    bg.addColorStop(0.42, '#c89b4b');
    bg.addColorStop(1, '#5a3e16');
    g.fillStyle = bg;
    g.fillRect(rx - bw / 2, by, bw, 2.4);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.fillRect(rx - bw / 2 + 1, by, bw * 0.35, 0.9);
  });

  // 4. Recessed Incised Cistern Conduit & Illuminated Crown Sigil
  g.fillStyle = '#070b12';
  g.fillRect(rx - 2.2, ry - 28.5, 4.4, 18.5);
  g.save();
  g.globalAlpha = pulse;
  g.fillStyle = unlocked ? accentColor : '#475569';
  g.fillRect(rx - 1.1, ry - 27.5, 2.2, 16.5);
  if (unlocked) {
    g.fillStyle = '#ffffff';
    g.fillRect(rx - 0.5, ry - 27, 1.0, 15.5);
  }
  g.restore();

  // Crown medallion housing + faceted vow crystal core
  const cY = ry - 27.5;
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(rx, cY, 5.2, 0, Math.PI * 2);
  g.fill();
  const cRim = g.createLinearGradient(rx - 4.5, cY - 4.5, rx + 4.5, cY + 4.5);
  cRim.addColorStop(0, '#fef08a');
  cRim.addColorStop(0.55, '#b48a46');
  cRim.addColorStop(1, '#4d3514');
  g.strokeStyle = cRim;
  g.lineWidth = 1.3;
  g.stroke();

  if (unlocked) {
    const cg = g.createRadialGradient(rx - 1, cY - 1, 0.5, rx, cY, 16);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.28, accentColor);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.55 + Math.sin(t * 3.8) * 0.16;
    g.fillStyle = cg;
    g.beginPath();
    g.arc(rx, cY, 16, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }
  g.fillStyle = unlocked ? accentColor : '#64748b';
  g.beginPath();
  g.moveTo(rx, cY - 3.6);
  g.lineTo(rx + 3.0, cY);
  g.lineTo(rx, cY + 3.6);
  g.lineTo(rx - 3.0, cY);
  g.closePath();
  g.fill();
  g.fillStyle = unlocked ? '#ffffff' : '#94a3b8';
  g.beginPath();
  g.arc(rx - 0.8, cY - 1.1, 1.1, 0, Math.PI * 2);
  g.fill();

  // NW Fresnel key highlight ridge along apex edge
  g.strokeStyle = unlocked ? 'rgba(255,255,255,0.6)' : 'rgba(203,213,225,0.34)';
  g.lineWidth = 1.0;
  g.beginPath();
  g.moveTo(rx - 7.4, ry - 28.5);
  g.lineTo(rx, ry - 38.6);
  g.stroke();

  // Floating dual counter-rotating brass & light armillary halo when unlocked
  if (unlocked) {
    const haloY = ry - 41 + Math.sin(t * 2.6) * 1.6;
    g.strokeStyle = '#fde68a';
    g.lineWidth = 1.25;
    g.beginPath();
    g.ellipse(rx, haloY, 9.6, 3.6, Math.sin(t * 1.1) * 0.16, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = accentColor;
    g.lineWidth = 1.05;
    g.beginPath();
    g.ellipse(rx, haloY, 6.8, 2.5, -Math.sin(t * 1.4) * 0.22, 0, Math.PI * 2);
    g.stroke();
    // Rising light motes
    for (let mi = 0; mi < 3; mi++) {
      const mp = (t * 0.55 + mi * 0.34) % 1;
      const mx = rx + Math.sin(t * 2.3 + mi * 2.2) * (6.5 + mp * 3);
      const my = ry - 12 - mp * 34;
      g.globalAlpha = (1 - mp) * 0.72;
      g.fillStyle = mi === 0 ? '#ffffff' : accentColor;
      g.fillRect(mx - 0.8, my - 0.8, 1.6, 1.6);
    }
    g.globalAlpha = 1;
  }
  g.restore();
}

/* ============================================================================
   UNIFIED ENTRY POINT: drawIsoNpc (Dispatches every Hub NPC to its bespoke model)
   ============================================================================ */
export function drawIsoNpcDetailed(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  roleOrId: string,
  t: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const key = String(roleOrId || '').toLowerCase();

  g.save();
  if (key === 'blacksmith' || key === 'ironjaw') {
    drawBlacksmith(g, rx, ry, t);
  } else if (key === 'scribe' || key === 'lyra') {
    drawScribe(g, rx, ry, t);
  } else if (key === 'shop' || key === 'pell' || key === 'merchant' || key === 'orin') {
    drawMerchant(g, rx, ry, t);
  } else if (key === 'apothecary' || key === 'alchemist' || key === 'vex') {
    drawApothecary(g, rx, ry, t);
  } else if (key === 'cartographer' || key === 'star_chart') {
    drawCartographer(g, rx, ry, t);
  } else if (key === 'classmaster' || key === 'warden' || key === 'kaelen') {
    drawClassMaster(g, rx, ry, t);
  } else if (key === 'vessa' || key === 'shelter') {
    drawVessa(g, rx, ry, t);
  } else if (key === 'cale' || key === 'rival') {
    drawCale(g, rx, ry, t);
  } else if (key === 'spirit_broker' || key === 'maren' || key === 'mystic') {
    drawSpiritBroker(g, rx, ry, t);
  } else if (key === 'vaelis' || key === 'broker') {
    drawBrokerVaelis(g, rx, ry, t);
  } else if (key === 'vow' || key === 'vow_shrine') {
    drawIsoVowShrine(g, rx, ry, t, true, color || '#f472b6');
  } else {
    drawMerchant(g, rx, ry, t);
  }
  g.restore();
}

/* ============================================================================
   12. CAPTIVE CAMPAIGN RESCUE CAGE (Back Bars -> Bespoke NPC -> Front Bars + Chains)
   ============================================================================ */
export function drawIsoCaptiveNpc(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  npcId: string,
  color: string,
  t: number,
  needsSpirit = false
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const cageW = 19;
  const cageH = 38;
  const pulse = 0.55 + Math.sin(t * 4.0) * 0.28;

  g.save();
  // Pulsing rescue distress beacon on the floor
  g.strokeStyle = needsSpirit ? '#9bf2ea' : color || '#ffe066';
  g.globalAlpha = pulse * 0.65;
  g.lineWidth = 1.8;
  g.beginPath();
  g.ellipse(rx, ry + 1.5, cageW + 7 + Math.sin(t * 3.4) * 2.2, (cageW + 7) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;

  // Heavy Iron Cage Floor Plate
  drawGroundShadow(g, rx, ry + 1, cageW + 2, 0, 0.58);
  g.fillStyle = '#090d16';
  g.beginPath();
  g.ellipse(rx, ry + 1, cageW, cageW * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#273244';
  g.beginPath();
  g.ellipse(rx, ry + 0.5, cageW - 1.5, (cageW - 1.5) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();

  // BACK iron cage bars (rendered BEHIND the captive NPC!)
  const backAngles = [-2.55, -2.05, -1.57, -1.08, -0.58];
  for (const a of backAngles) {
    const bx = rx + Math.cos(a) * (cageW - 2.2);
    const by = ry + Math.sin(a) * (cageW - 2.2) * ISO_ELLIPSE_Y;
    g.strokeStyle = '#090d16';
    g.lineWidth = 3.0;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(bx, by - cageH);
    g.stroke();
    g.strokeStyle = '#475569';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(bx, by - cageH);
    g.stroke();
  }

  // The actual bespoke Hub NPC trapped inside!
  drawIsoNpcDetailed(g, rx, ry - 1, color, npcId, t);

  // FRONT iron cage bars (rendered IN FRONT of the captive NPC!)
  const frontAngles = [0.25, 0.9, 1.57, 2.24, 2.89];
  for (const a of frontAngles) {
    const fx = rx + Math.cos(a) * (cageW - 2.2);
    const fy = ry + Math.sin(a) * (cageW - 2.2) * ISO_ELLIPSE_Y;
    g.strokeStyle = '#090d16';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(fx, fy);
    g.lineTo(fx, fy - cageH);
    g.stroke();
    g.strokeStyle = '#64748b';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(fx, fy);
    g.lineTo(fx, fy - cageH);
    g.stroke();
    g.strokeStyle = '#94a3b8';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(fx - 0.5, fy);
    g.lineTo(fx - 0.5, fy - cageH);
    g.stroke();
  }

  // Top domed iron crown ring & suspension shackle
  g.strokeStyle = '#090d16';
  g.lineWidth = 4.2;
  g.beginPath();
  g.ellipse(rx, ry - cageH, cageW - 1.5, (cageW - 1.5) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#7c8ba1';
  g.lineWidth = 2.0;
  g.beginPath();
  g.ellipse(rx, ry - cageH, cageW - 1.5, (cageW - 1.5) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.stroke();

  // Heavy Brass Padlock on front bar
  g.fillStyle = '#090d16';
  g.fillRect(rx - 3.2, ry - 18.5, 6.4, 6.4);
  g.fillStyle = needsSpirit ? '#5eead4' : '#f59e0b';
  g.fillRect(rx - 2.3, ry - 17.6, 4.6, 4.6);
  g.fillStyle = '#fef08a';
  g.fillRect(rx - 1.6, ry - 16.9, 1.8, 1.6);

  // Glowing Spectral Chains if Spirit Form is required to unlock
  if (needsSpirit) {
    g.strokeStyle = '#9bf2ea';
    g.lineWidth = 2.0;
    g.globalAlpha = 0.82;
    g.beginPath();
    g.moveTo(rx - cageW + 2, ry - 10);
    g.quadraticCurveTo(rx, ry - 20 + Math.sin(t * 5) * 1.5, rx + cageW - 2, ry - 28);
    g.moveTo(rx - cageW + 2, ry - 28);
    g.quadraticCurveTo(rx, ry - 14 - Math.sin(t * 5) * 1.5, rx + cageW - 2, ry - 10);
    g.stroke();
  }

  g.restore();
}
