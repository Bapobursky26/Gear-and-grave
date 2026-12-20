/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Story Bible Atmospheric Delivery UI
 *
 * 1. Ominous Line Messenger (bottom-left, 1 line at a time, ~5s fade, queued, skippable)
 * 2. Act Intro & Outro Title Cards (bespoke SVG Rain emblem, poetic 1-line subtitle, <=3s lock, skippable)
 * 3. Scripted Boss Intro Beats (1.8-2.6s horizontal band, crest + 1 line, no tutorial text, skippable)
 * 4. Side Area / Secret Scene Reveal Card (non-blocking atmospheric toast card)
 *
 * Respects prefers-reduced-motion and Act VI Hush (strictly silent text-only beats).
 */

import type { RainId } from './sevenRains';
import { rainEmblemSVG } from './storyBible';

interface OminousEntry {
  text: string;
  color: string;
  speaker?: string;
  durationMs: number;
  silent?: boolean;
}

const ominousQueue: OminousEntry[] = [];
let ominousEl: HTMLDivElement | null = null;
let ominousTimer: number | null = null;
let activeCardEl: HTMLDivElement | null = null;
let activeCardTimer: number | null = null;
let activeCardSkipAt = 0;

function ensureOminousEl(): HTMLDivElement {
  if (ominousEl && ominousEl.isConnected) return ominousEl;
  const el = document.createElement('div');
  el.id = 'ominous-line-banner';
  el.className = 'ominous-line';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.title = 'Click to dismiss';
  el.addEventListener('click', () => {
    clearOminousCurrent();
  });
  document.body.appendChild(el);
  ominousEl = el;
  return el;
}

function clearOminousCurrent() {
  if (ominousTimer !== null) {
    window.clearTimeout(ominousTimer);
    ominousTimer = null;
  }
  if (ominousEl) {
    ominousEl.classList.remove('visible');
  }
  window.setTimeout(() => {
    if (ominousQueue.length > 0 && ominousTimer === null) {
      showNextOminous();
    }
  }, 240);
}

function showNextOminous() {
  const next = ominousQueue.shift();
  if (!next) return;
  const el = ensureOminousEl();
  el.style.setProperty('--om-color', next.color);
  el.innerHTML =
    (next.speaker ? `<span class="ominous-speaker">${escapeHtml(next.speaker)}</span>` : '') +
    `<span class="ominous-text">${escapeHtml(next.text)}</span>` +
    (next.silent ? `<span class="ominous-hush-mark">HUSH</span>` : '');
  // Force layout so repeated lines smoothly transition in
  void el.offsetWidth;
  el.classList.add('visible');
  ominousTimer = window.setTimeout(() => {
    ominousTimer = null;
    if (ominousEl) ominousEl.classList.remove('visible');
    window.setTimeout(() => {
      if (ominousQueue.length > 0 && ominousTimer === null) {
        showNextOminous();
      }
    }, 320);
  }, next.durationMs);
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function queueOminousLine(
  text: string,
  opts?: {
    color?: string;
    speaker?: string;
    durationMs?: number;
    silent?: boolean;
    replace?: boolean;
  }
) {
  if (!text || typeof document === 'undefined') return;
  const entry: OminousEntry = {
    text,
    color: opts?.color || '#9be0ff',
    speaker: opts?.speaker,
    durationMs: opts?.durationMs || 5000,
    silent: Boolean(opts?.silent)
  };
  if (opts?.replace) {
    ominousQueue.length = 0;
    if (ominousTimer !== null) {
      window.clearTimeout(ominousTimer);
      ominousTimer = null;
    }
    ominousQueue.push(entry);
    showNextOminous();
    return;
  }
  // Avoid exact duplicate queued back-to-back
  if (ominousQueue.length && ominousQueue[ominousQueue.length - 1].text === text) return;
  ominousQueue.push(entry);
  if (ominousQueue.length > 4) ominousQueue.shift();
  if (ominousTimer === null) {
    showNextOminous();
  }
}

export function dismissStoryOverlay() {
  if (activeCardTimer !== null) {
    window.clearTimeout(activeCardTimer);
    activeCardTimer = null;
  }
  if (activeCardEl) {
    const el = activeCardEl;
    activeCardEl = null;
    el.classList.remove('visible');
    window.setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 280);
  }
}

function attachSkipHandlers(el: HTMLElement) {
  const onSkip = () => {
    if (performance.now() < activeCardSkipAt) return;
    dismissStoryOverlay();
  };
  el.addEventListener('click', onSkip);
  const keyFn = () => {
    if (!activeCardEl) {
      window.removeEventListener('keydown', keyFn);
      return;
    }
    if (performance.now() >= activeCardSkipAt) {
      window.removeEventListener('keydown', keyFn);
      dismissStoryOverlay();
    }
  };
  window.addEventListener('keydown', keyFn, { once: false });
  window.setTimeout(() => window.removeEventListener('keydown', keyFn), 3600);
}

export function showActCard(opts: {
  mode: 'intro' | 'outro';
  roman: string;
  rainId: RainId;
  rainName: string;
  landName: string;
  line: string;
  color: string;
  silent?: boolean;
}) {
  if (typeof document === 'undefined') return;
  dismissStoryOverlay();
  const el = document.createElement('div');
  el.className = `story-act-card story-act-${opts.mode}`;
  el.style.setProperty('--act-color', opts.color);
  el.innerHTML =
    `<div class="story-act-card-inner">` +
    `<div class="story-act-emblem">${rainEmblemSVG(opts.rainId, 60)}</div>` +
    `<div class="story-act-eyebrow">${opts.mode === 'intro' ? `ACT ${escapeHtml(opts.roman)} · ${escapeHtml(opts.rainName).toUpperCase()}` : `ACT ${escapeHtml(opts.roman)} CONCLUDED`}</div>` +
    `<div class="story-act-title">${escapeHtml(opts.landName)}</div>` +
    `<div class="story-act-rule"></div>` +
    `<div class="story-act-line">${escapeHtml(opts.line)}</div>` +
    `<div class="story-act-skip">${opts.silent ? 'Quiet falls · ' : ''}Tap or press any key to continue</div>` +
    `</div>`;
  document.body.appendChild(el);
  activeCardEl = el;
  // Skippable immediately after brief fade-in, max 2.9s auto-dismiss (co-op <= 3s rule)
  activeCardSkipAt = performance.now() + 260;
  attachSkipHandlers(el);
  void el.offsetWidth;
  el.classList.add('visible');
  activeCardTimer = window.setTimeout(dismissStoryOverlay, opts.mode === 'outro' ? 2900 : 2700);
}

export function showBossIntroBeat(opts: {
  rainId: RainId;
  bossName: string;
  subtitle: string;
  line: string;
  color: string;
  silent?: boolean;
  onFinish?: () => void;
}) {
  if (typeof document === 'undefined') return;
  dismissStoryOverlay();
  const el = document.createElement('div');
  el.className = 'story-boss-beat';
  el.style.setProperty('--boss-color', opts.color);
  el.innerHTML =
    `<div class="story-boss-beat-inner">` +
    `<div class="story-boss-emblem">${rainEmblemSVG(opts.rainId, 48)}</div>` +
    `<div class="story-boss-copy">` +
    `<div class="story-boss-sub">${escapeHtml(opts.subtitle)}${opts.silent ? ' · SILENCE' : ''}</div>` +
    `<div class="story-boss-name">${escapeHtml(opts.bossName)}</div>` +
    `<div class="story-boss-line">${escapeHtml(opts.line)}</div>` +
    `</div>` +
    `</div>`;
  document.body.appendChild(el);
  activeCardEl = el;
  activeCardSkipAt = performance.now() + 220;
  attachSkipHandlers(el);
  void el.offsetWidth;
  el.classList.add('visible');
  activeCardTimer = window.setTimeout(() => {
    dismissStoryOverlay();
    if (opts.onFinish) opts.onFinish();
  }, 2400);
}

export function showStoryDiscoveryToast(opts: {
  eyebrow: string;
  title: string;
  excerpt: string;
  color: string;
  svgHtml?: string;
}) {
  if (typeof document === 'undefined') return;
  queueOminousLine(`${opts.eyebrow}: ${opts.title} — ${opts.excerpt}`, {
    color: opts.color,
    durationMs: 5600
  });
}
