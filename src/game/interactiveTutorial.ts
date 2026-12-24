/**
 * Gear & Grave — Optional Interactive Walkthrough Tutorial
 *
 * Non-blocking, live in-world coach that walks players through every core and
 * advanced mechanic by detecting real player actions (moving, striking dummies,
 * dodge-rolling, flasks/skills, opening Bag, Skill Web, Quests, World Map,
 * Pell's Forecast, Crafting, Essence, and Soul Form / Endgame).
 *
 * Always optional: new players see a small non-blocking invite card with
 * "Start Tour" / "Skip", and anyone can replay or minimize anytime.
 */

export type TutorialDevice = 'keys' | 'pad' | 'touch';

export type TutorialEvent =
  | 'move'
  | 'attack'
  | 'dummy_hit'
  | 'dodge'
  | 'flask'
  | 'skill'
  | 'bag'
  | 'web'
  | 'quest'
  | 'quest_board'
  | 'map'
  | 'forecast'
  | 'craft'
  | 'essence'
  | 'soul';

export type TutorialWorldTarget = 'dummy' | 'pell' | 'torvald' | 'portal' | null;

export interface InteractiveTutorialStep {
  id: string;
  track: 'core' | 'systems';
  title: string;
  accent: string;
  body: Record<TutorialDevice, string>;
  actionLabel: string;
  goalCount: number;
  accepts: TutorialEvent[];
  worldTarget?: TutorialWorldTarget;
  menuDock?: boolean; // Dock softly at bottom-right while menus are open
}

export const INTERACTIVE_TUTORIAL_STEPS: InteractiveTutorialStep[] = [
  {
    id: 'walk_move',
    track: 'core',
    title: 'Move Around Dry Harbor',
    accent: '#f2c14e',
    body: {
      keys: 'Use WASD or Arrow keys to walk across the pier. Space jumps and S drops through ledges.',
      pad: 'Move with the Left Stick. Press A / Cross to jump over steps and obstacles.',
      touch: 'Drag the Left Thumbstick to move around Dry Harbor.',
    },
    actionLabel: 'Walk a short distance',
    goalCount: 48,
    accepts: ['move'],
  },
  {
    id: 'walk_attack',
    track: 'core',
    title: 'Aim & Strike a Training Dummy',
    accent: '#ff9a47',
    body: {
      keys: 'Aim with your mouse cursor and click (or press J) to strike the Training Dummy.',
      pad: 'Aim with the Right Stick and press X / Square to strike a Training Dummy.',
      touch: 'Drag the Right Aim Stick (or tap Lock-On) to attack the Training Dummy.',
    },
    actionLabel: 'Attack or hit a Dummy',
    goalCount: 1,
    accepts: ['attack', 'dummy_hit'],
    worldTarget: 'dummy',
  },
  {
    id: 'walk_dodge',
    track: 'core',
    title: 'Dodge Roll (Invulnerability)',
    accent: '#7fe0ff',
    body: {
      keys: 'Press Shift or K to dodge-roll through enemy attacks and hazards with brief i-frames.',
      pad: 'Press B / Circle to dodge-roll cleanly through incoming hits.',
      touch: 'Tap the Dodge button on the right cluster to roll with i-frames.',
    },
    actionLabel: 'Perform a Dodge Roll',
    goalCount: 1,
    accepts: ['dodge'],
  },
  {
    id: 'walk_flask_skill',
    track: 'core',
    title: 'Drink a Flask or Cast a Skill',
    accent: '#54d17a',
    body: {
      keys: 'Press F (or 1–5) for Flasks, and Q / R / C for your equipped Active Skills.',
      pad: 'Press LB/L1 for a Flask, or RB / LT / RT for your Active Skills.',
      touch: 'Tap Flask or any S1–S5 slot on your thumb bar.',
    },
    actionLabel: 'Use a Flask or Skill',
    goalCount: 1,
    accepts: ['flask', 'skill'],
  },
  {
    id: 'walk_bag',
    track: 'core',
    title: 'Open Bag & Inspect Gear',
    accent: '#60a5fa',
    body: {
      keys: 'Press I (or Tab) to open your Bag. Hover gear to read stats and hold compare to check equipped pieces.',
      pad: 'Press Start / Options to open your Bag and compare gear side-by-side.',
      touch: 'Tap Bag to inspect your gear, Runes, and crafting orbs.',
    },
    actionLabel: 'Open your Bag',
    goalCount: 1,
    accepts: ['bag'],
    menuDock: true,
  },
  {
    id: 'walk_web_quests',
    track: 'core',
    title: 'Skill Web & Compact Quests',
    accent: '#c98aff',
    body: {
      keys: 'Open the Web tab (or Quests [J]). Click distant nodes to preview paths; click the compact top-left quest chip anytime.',
      pad: 'Open Web or World → Quests from the top nav bar to plan your build and track jobs.',
      touch: 'Tap Web or Quests in the nav bar. Tap the compact quest chip top-left to expand or minimize it.',
    },
    actionLabel: 'Open Skill Web or Quests',
    goalCount: 1,
    accepts: ['web', 'quest', 'quest_board'],
    menuDock: true,
  },
  {
    id: 'walk_map',
    track: 'systems',
    title: 'World Atlas & Astrolabes',
    accent: '#38bdf8',
    body: {
      keys: 'Press M (or click MAP beside the Mana globe) to explore Acts I–VII, Astrolabe charts, and branching rooms.',
      pad: 'Press R3 (or click MAP) to view the World Atlas and launch runs.',
      touch: 'Tap MAP to open the World Atlas — pinch with two fingers to zoom!',
    },
    actionLabel: 'Open the World Map',
    goalCount: 1,
    accepts: ['map'],
    worldTarget: 'portal',
    menuDock: true,
  },
  {
    id: 'walk_forecast',
    track: 'systems',
    title: 'Pell’s Forecast & Side Quests',
    accent: '#fde047',
    body: {
      keys: 'Visit Pell in Dry Harbor (press E nearby) to layer Rains on the Forecast and pin up to 3 compact side jobs.',
      pad: 'Press Y / Triangle near Pell to check the Forecast Chalkboard and side quests.',
      touch: 'Tap Use near Pell to layer Rains and accept side quests.',
    },
    actionLabel: 'Open Forecast or Quest Board',
    goalCount: 1,
    accepts: ['forecast', 'quest_board'],
    worldTarget: 'pell',
    menuDock: true,
  },
  {
    id: 'walk_craft',
    track: 'systems',
    title: 'Crafting Orbs, Runes & Forge',
    accent: '#fb923c',
    body: {
      keys: 'Visit Torvald (or use orbs in your Bag): Transmute → Ascension → Sovereign upgrade rarity; Runes grant local elemental & stat bonuses.',
      pad: 'Interact with Torvald in Dry Harbor or drag crafting orbs onto items in your Bag.',
      touch: 'Visit Torvald or tap crafting orbs and Runes inside your Bag.',
    },
    actionLabel: 'Visit Forge or Crafting',
    goalCount: 1,
    accepts: ['craft'],
    worldTarget: 'torvald',
    menuDock: true,
  },
  {
    id: 'walk_essence',
    track: 'systems',
    title: 'Essence, Minions & Auras',
    accent: '#93c5fd',
    body: {
      keys: 'Open Build → Essence to reserve Essence for permanent Minions, Auras, and Cast-On triggers. Essence Orbs add +100 Base Essence.',
      pad: 'Open Build → Essence in the nav bar to manage Minions, Auras, and Cast-On links.',
      touch: 'Open Build → Essence to summon permanent Minions and toggle Auras.',
    },
    actionLabel: 'Open the Essence panel',
    goalCount: 1,
    accepts: ['essence'],
    menuDock: true,
  },
  {
    id: 'walk_soul',
    track: 'systems',
    title: 'Soul Form & Endgame Tour Complete',
    accent: '#9bf2ea',
    body: {
      keys: 'Once unlocked, press G for Spectral Form to break Spirit Chains. Conquer Depth 20 to unlock Pinnacle Bosses, 8-slot Sets, Shards & the Cistern Raid!',
      pad: 'Press L3 to shift into Spectral Form once unlocked. Replay this tour anytime in Settings.',
      touch: 'Tap Soul once unlocked to enter Spectral Form. Replay anytime from Settings!',
    },
    actionLabel: 'Try Soul Form or Finish Tour',
    goalCount: 1,
    accepts: ['soul'],
    menuDock: true,
  },
];

export interface InteractiveTutorialCallbacks {
  getDevice: () => TutorialDevice;
  isMenuOpen: () => boolean;
  onMarkSeen: () => void;
  onOpenReferenceGuide: () => void;
  onStepCompleteSfx?: () => void;
}

export class InteractiveTutorialController {
  private cb: InteractiveTutorialCallbacks;
  private cardEl: HTMLDivElement | null = null;
  private inviteEl: HTMLDivElement | null = null;
  private active = false;
  private inviteOpen = false;
  private stepIdx = 0;
  private progress = 0;
  private completedFlash = false;
  private minimized = false;
  private advanceTimer: number | null = null;
  private moveOrigin: { x: number; y: number } | null = null;
  private lastKey = '';

  constructor(cb: InteractiveTutorialCallbacks) {
    this.cb = cb;
  }

  get isActive(): boolean {
    return this.active;
  }

  get isInviteOpen(): boolean {
    return this.inviteOpen;
  }

  get currentStep(): InteractiveTutorialStep | null {
    return this.active ? INTERACTIVE_TUTORIAL_STEPS[this.stepIdx] || null : null;
  }

  getWorldTarget(): TutorialWorldTarget {
    if (!this.active || this.completedFlash) return null;
    return INTERACTIVE_TUTORIAL_STEPS[this.stepIdx]?.worldTarget || null;
  }

  /** Shows a sleek, non-blocking optional tour invitation card (never locks gameplay). */
  offerOptionalTour(): void {
    if (this.active || this.inviteOpen || typeof document === 'undefined') return;
    this.inviteOpen = true;
    const el = document.createElement('div');
    el.id = 'tut-invite-card';
    el.className = 'tut-invite-card';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Optional interactive tutorial');
    el.innerHTML =
      `<div class="tut-invite-copy">` +
      `<b>Optional Interactive Tour</b>` +
      `<span>Learn controls, combat, gear, quests &amp; systems step-by-step.</span>` +
      `</div>` +
      `<div class="tut-invite-actions">` +
      `<button type="button" class="tut-btn-start">Start Tour</button>` +
      `<button type="button" class="tut-btn-skip">Skip</button>` +
      `</div>`;
    const startBtn = el.querySelector('.tut-btn-start') as HTMLButtonElement | null;
    const skipBtn = el.querySelector('.tut-btn-skip') as HTMLButtonElement | null;
    if (startBtn) {
      startBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.dismissInvite();
        this.start(0);
      });
    }
    if (skipBtn) {
      skipBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.dismissInvite();
        this.cb.onMarkSeen();
      });
    }
    document.body.appendChild(el);
    this.inviteEl = el;
    void el.offsetWidth;
    el.classList.add('visible');
  }

  dismissInvite(): void {
    this.inviteOpen = false;
    if (this.inviteEl) {
      const node = this.inviteEl;
      this.inviteEl = null;
      node.remove();
    }
  }

  start(startIndex = 0): void {
    if (typeof document === 'undefined') return;
    this.dismissInvite();
    this.clearAdvanceTimer();
    this.active = true;
    this.minimized = false;
    this.stepIdx = Math.max(0, Math.min(INTERACTIVE_TUTORIAL_STEPS.length - 1, startIndex));
    this.progress = 0;
    this.completedFlash = false;
    this.moveOrigin = null;
    this.lastKey = '';
    this.ensureCard();
    this.render();
  }

  stop(markSeen = true): void {
    this.clearAdvanceTimer();
    this.active = false;
    this.completedFlash = false;
    this.moveOrigin = null;
    if (this.cardEl) {
      this.cardEl.remove();
      this.cardEl = null;
    }
    if (markSeen) this.cb.onMarkSeen();
  }

  jumpTo(idx: number): void {
    if (!this.active) return;
    this.clearAdvanceTimer();
    this.stepIdx = Math.max(0, Math.min(INTERACTIVE_TUTORIAL_STEPS.length - 1, idx));
    this.progress = 0;
    this.completedFlash = false;
    this.moveOrigin = null;
    this.lastKey = '';
    this.render();
  }

  next(): void {
    if (!this.active) return;
    if (this.stepIdx >= INTERACTIVE_TUTORIAL_STEPS.length - 1) {
      this.stop(true);
      return;
    }
    this.jumpTo(this.stepIdx + 1);
  }

  prev(): void {
    if (!this.active) return;
    if (this.stepIdx > 0) this.jumpTo(this.stepIdx - 1);
  }

  /** Tracks real player movement distance for the movement step. */
  tickMovement(px: number, py: number): void {
    if (!this.active || this.completedFlash) return;
    const step = INTERACTIVE_TUTORIAL_STEPS[this.stepIdx];
    if (!step || step.id !== 'walk_move') return;
    if (!this.moveOrigin) {
      this.moveOrigin = { x: px, y: py };
      return;
    }
    const dist = Math.min(step.goalCount, Math.round(Math.hypot(px - this.moveOrigin.x, py - this.moveOrigin.y)));
    if (dist !== this.progress) {
      this.progress = dist;
      if (this.progress >= step.goalCount) {
        this.completeCurrentStep();
      } else {
        this.render();
      }
    }
  }

  /** Syncs layout positioning (e.g. dock at bottom-right while menus are open) & device hints. */
  syncUI(): void {
    if (!this.active || !this.cardEl) return;
    this.render();
  }

  recordEvent(ev: TutorialEvent, amount = 1): void {
    if (!this.active || this.completedFlash) return;
    const step = INTERACTIVE_TUTORIAL_STEPS[this.stepIdx];
    if (!step || !step.accepts.includes(ev)) return;
    this.progress = Math.min(step.goalCount, this.progress + amount);
    if (this.progress >= step.goalCount) {
      this.completeCurrentStep();
    } else {
      this.render();
    }
  }

  private completeCurrentStep(): void {
    if (this.completedFlash) return;
    this.completedFlash = true;
    this.cb.onStepCompleteSfx?.();
    this.render();
    this.clearAdvanceTimer();
    this.advanceTimer = window.setTimeout(() => {
      this.advanceTimer = null;
      if (!this.active) return;
      if (this.stepIdx >= INTERACTIVE_TUTORIAL_STEPS.length - 1) {
        this.stop(true);
      } else {
        this.jumpTo(this.stepIdx + 1);
      }
    }, 950);
  }

  private clearAdvanceTimer(): void {
    if (this.advanceTimer !== null) {
      window.clearTimeout(this.advanceTimer);
      this.advanceTimer = null;
    }
  }

  private ensureCard(): void {
    if (this.cardEl && this.cardEl.isConnected) return;
    const el = document.createElement('div');
    el.id = 'interactive-tutorial-card';
    el.className = 'tut-coach-card';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Interactive tutorial step');
    el.addEventListener('click', (ev) => ev.stopPropagation());
    el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    el.addEventListener('touchstart', (ev) => ev.stopPropagation());
    document.body.appendChild(el);
    this.cardEl = el;
  }

  private render(): void {
    const el = this.cardEl;
    if (!el || !this.active) return;
    const step = INTERACTIVE_TUTORIAL_STEPS[this.stepIdx];
    if (!step) return;
    const dev = this.cb.getDevice();
    const menuOpen = this.cb.isMenuOpen();
    const dockBottom = menuOpen && Boolean(step.menuDock || menuOpen);
    const pct = Math.min(100, Math.round((this.progress / Math.max(1, step.goalCount)) * 100));
    const renderKey = `${this.stepIdx}|${this.progress}|${this.completedFlash ? 1 : 0}|${this.minimized ? 1 : 0}|${dev}|${dockBottom ? 1 : 0}`;
    if (renderKey === this.lastKey) return;
    this.lastKey = renderKey;

    el.classList.toggle('dock-bottom', dockBottom);
    el.classList.toggle('minimized', this.minimized);
    el.classList.toggle('completed', this.completedFlash);
    el.style.setProperty('--tut-accent', this.completedFlash ? '#54d17a' : step.accent);

    const trackLabel = step.track === 'core' ? 'BASICS' : 'SYSTEMS';
    const isLast = this.stepIdx >= INTERACTIVE_TUTORIAL_STEPS.length - 1;

    if (this.minimized) {
      el.innerHTML =
        `<div class="tut-mini-row">` +
        `<span class="tut-step-tag">${trackLabel} ${this.stepIdx + 1}/${INTERACTIVE_TUTORIAL_STEPS.length}</span>` +
        `<b class="tut-mini-title">${this.escape(step.title)}</b>` +
        `<button type="button" class="tut-icon-btn" data-act="expand" title="Expand Tour">▾</button>` +
        `<button type="button" class="tut-icon-btn" data-act="exit" title="Exit Tour">×</button>` +
        `</div>`;
    } else {
      el.innerHTML =
        `<div class="tut-head">` +
        `<div class="tut-head-left">` +
        `<span class="tut-step-tag">${trackLabel} · ${this.stepIdx + 1}/${INTERACTIVE_TUTORIAL_STEPS.length}</span>` +
        `<b class="tut-title">${this.escape(step.title)}</b>` +
        `</div>` +
        `<div class="tut-head-btns">` +
        `<button type="button" class="tut-icon-btn" data-act="min" title="Minimize">▴</button>` +
        `<button type="button" class="tut-icon-btn" data-act="exit" title="Exit Tour">×</button>` +
        `</div>` +
        `</div>` +
        `<div class="tut-body">${this.escape(step.body[dev] || step.body.keys)}</div>` +
        `<div class="tut-goal-row">` +
        `<span class="tut-goal-lbl">${this.completedFlash ? '✓ Step complete!' : this.escape(step.actionLabel)}</span>` +
        `<span class="tut-goal-cnt">${this.completedFlash ? '✓' : step.goalCount > 1 ? `${this.progress}/${step.goalCount}` : '0/1'}</span>` +
        `</div>` +
        `<div class="tut-prog"><div style="width:${this.completedFlash ? 100 : pct}%"></div></div>` +
        `<div class="tut-nav">` +
        `<button type="button" class="tut-nav-btn" data-act="prev"${this.stepIdx === 0 ? ' disabled' : ''}>←</button>` +
        `<button type="button" class="tut-nav-btn" data-act="guide">Guide</button>` +
        `<button type="button" class="tut-nav-btn tut-nav-primary" data-act="next">${isLast ? 'Finish' : 'Next →'}</button>` +
        `</div>`;
    }

    el.querySelectorAll('button[data-act]').forEach((btnNode) => {
      btnNode.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const act = (btnNode as HTMLButtonElement).dataset.act;
        if (act === 'min') {
          this.minimized = true;
          this.render();
        } else if (act === 'expand') {
          this.minimized = false;
          this.render();
        } else if (act === 'exit') {
          this.stop(true);
        } else if (act === 'prev') {
          this.prev();
        } else if (act === 'next') {
          this.next();
        } else if (act === 'guide') {
          this.cb.onOpenReferenceGuide();
        }
      });
    });
  }

  private escape(s: string): string {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  destroy(): void {
    this.dismissInvite();
    this.stop(false);
  }
}
