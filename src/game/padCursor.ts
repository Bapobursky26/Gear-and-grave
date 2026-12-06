/**
 * Compact Destiny 2-style Controller Menu Cursor.
 * - Sleek 18px glowing ring + 3px center dot (smaller & tighter than Destiny 2's).
 * - Smooth analog Left Stick movement with gentle magnetic friction slowdown over clickable UI.
 * - Right Stick scrolls the hovered scrollable panel (or #menu).
 * - Synthetic Pointer/Mouse hover events so inventory tooltips & popovers appear seamlessly.
 * - A button clicks AND supports hold-to-drag (for inventory grid drag-and-drop & range sliders).
 * - X / Y dispatches contextmenu (quick-equip / secondary item action).
 * - LB / RB cycles top menu navigation tabs (.game-nav-tab).
 * - D-pad snaps cleanly to the nearest interactive control in that direction.
 */

export interface PadMenuInput {
  lx: number;
  ly: number;
  rx: number;
  ry: number;
  aDown: boolean;
  aPressed: boolean;
  aReleased: boolean;
  bPressed: boolean;
  xPressed: boolean;
  yPressed: boolean;
  lbPressed: boolean;
  rbPressed: boolean;
  dpadLeft: boolean;
  dpadRight: boolean;
  dpadUp: boolean;
  dpadDown: boolean;
}

export interface PadCursorResult {
  closeRequested: boolean;
}

const INTERACTIVE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[role="button"]',
  '.game-nav-tab',
  '.slot',
  '.bag-item',
  '.inv-item',
  '.eq-slot',
  '.stash-item',
  '.item-card',
  '.mp-card',
  '.tree-node',
  '.craft-orb',
  '[data-item-id]',
  'g[data-node]'
].join(',');

export class ControllerMenuCursor {
  private el: HTMLDivElement;
  private ring: HTMLDivElement;
  private dot: HTMLDivElement;

  private x = window.innerWidth * 0.5;
  private y = window.innerHeight * 0.5;
  private visible = false;

  private hoveredEl: Element | null = null;
  private dragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragTarget: Element | null = null;
  private activeSlider: HTMLInputElement | null = null;
  private pulseTimer = 0;

  constructor() {
    this.el = document.createElement('div');
    this.el.id = 'pad-menu-cursor';
    this.el.setAttribute('aria-hidden', 'true');
    Object.assign(this.el.style, {
      position: 'fixed',
      left: '0px',
      top: '0px',
      width: '18px',
      height: '18px',
      marginLeft: '-9px',
      marginTop: '-9px',
      pointerEvents: 'none',
      zIndex: '10050',
      display: 'none',
      willChange: 'transform',
      transition: 'opacity 120ms ease'
    });

    this.ring = document.createElement('div');
    Object.assign(this.ring.style, {
      position: 'absolute',
      inset: '0',
      borderRadius: '50%',
      border: '1.75px solid rgba(242, 193, 78, 0.92)',
      background: 'radial-gradient(circle, rgba(242, 193, 78, 0.14) 0%, rgba(16, 19, 30, 0.24) 72%, transparent 100%)',
      boxShadow: '0 0 8px rgba(242, 193, 78, 0.45), 0 0 0 1px rgba(8, 10, 18, 0.72)',
      transition: 'transform 90ms ease, border-color 90ms ease, box-shadow 90ms ease'
    });

    this.dot = document.createElement('div');
    Object.assign(this.dot.style, {
      position: 'absolute',
      left: '50%',
      top: '50%',
      width: '3px',
      height: '3px',
      marginLeft: '-1.5px',
      marginTop: '-1.5px',
      borderRadius: '50%',
      background: '#fff6d6',
      boxShadow: '0 0 4px rgba(255, 246, 214, 0.95)'
    });

    this.el.appendChild(this.ring);
    this.el.appendChild(this.dot);
    document.body.appendChild(this.el);
  }

  public setVisible(show: boolean, menuEl?: HTMLElement | null): void {
    if (this.visible === show) return;
    this.visible = show;
    if (show) {
      if (menuEl && !menuEl.hidden) {
        const r = menuEl.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          // Keep cursor inside menu bounds on open
          if (this.x < r.left || this.x > r.right || this.y < r.top || this.y > r.bottom) {
            this.x = r.left + r.width * 0.5;
            this.y = r.top + Math.min(r.height * 0.35, 160);
          }
        }
      }
      this.el.style.display = 'block';
      this.applyTransform(false, false);
    } else {
      if (this.dragging) this.cancelDrag();
      this.clearHover();
      this.activeSlider = null;
      this.el.style.display = 'none';
    }
  }

  public isVisible(): boolean {
    return this.visible;
  }

  public update(dt: number, menuEl: HTMLElement, inp: PadMenuInput): PadCursorResult {
    if (!this.visible) this.setVisible(true, menuEl);

    const safeDt = Math.min(0.05, Math.max(0.004, dt || 1 / 60));

    // B button closes menu (or releases active drag/input first)
    if (inp.bPressed) {
      if (this.dragging) {
        this.cancelDrag();
        return { closeRequested: false };
      }
      const active = document.activeElement as HTMLElement | null;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) {
        active.blur();
        return { closeRequested: false };
      }
      return { closeRequested: true };
    }

    // LB / RB cycles top navigation tabs (.game-nav-tab)
    if (inp.lbPressed || inp.rbPressed) {
      this.cycleNavTab(menuEl, inp.rbPressed ? 1 : -1);
    }

    // D-pad snaps cursor cleanly toward nearest interactive element
    if (inp.dpadLeft || inp.dpadRight || inp.dpadUp || inp.dpadDown) {
      const dx = (inp.dpadRight ? 1 : 0) - (inp.dpadLeft ? 1 : 0);
      const dy = (inp.dpadDown ? 1 : 0) - (inp.dpadUp ? 1 : 0);
      this.snapInDirection(menuEl, dx, dy);
    }

    // Left stick movement with smooth quadratic acceleration + magnetic friction over interactive UI
    const dead = 0.16;
    const mag = Math.hypot(inp.lx, inp.ly);
    const overInteractive = !!this.findInteractive(this.hoveredEl);

    if (mag > dead) {
      const norm = Math.min(1, (mag - dead) / (1 - dead));
      const curve = norm * (0.42 + 0.58 * norm);
      const baseSpeed = 640; // px/sec at full tilt
      const friction = overInteractive && !this.dragging ? 0.5 : 1.0;
      const speed = baseSpeed * curve * friction;
      const ux = inp.lx / mag;
      const uy = inp.ly / mag;
      this.x = Math.max(6, Math.min(window.innerWidth - 6, this.x + ux * speed * safeDt));
      this.y = Math.max(6, Math.min(window.innerHeight - 6, this.y + uy * speed * safeDt));
    }

    // Right stick scrolls hovered scrollable panel (or #menu)
    const rDead = 0.2;
    if (Math.abs(inp.ry) > rDead || Math.abs(inp.rx) > rDead) {
      const scroller = this.findScrollable(this.hoveredEl, menuEl);
      if (scroller) {
        const ryNorm = Math.abs(inp.ry) > rDead ? Math.sign(inp.ry) * ((Math.abs(inp.ry) - rDead) / (1 - rDead)) : 0;
        const rxNorm = Math.abs(inp.rx) > rDead ? Math.sign(inp.rx) * ((Math.abs(inp.rx) - rDead) / (1 - rDead)) : 0;
        scroller.scrollTop += ryNorm * 620 * safeDt;
        scroller.scrollLeft += rxNorm * 520 * safeDt;
      }
    }

    // Hit-test element under cursor and dispatch synthetic hover/move events
    const hit = document.elementFromPoint(this.x, this.y);
    this.updateHover(hit);

    // Handle active range slider dragging
    if (this.activeSlider && inp.aDown) {
      this.setSliderFromCursor(this.activeSlider);
    } else if (this.dragging && inp.aDown) {
      this.dispatchPointer('pointermove', this.dragTarget || hit || window, 1);
      if (hit) this.dispatchMouse('mousemove', hit, 1);
    }

    // A button pressed -> pointerdown / mousedown
    if (inp.aPressed) {
      this.pulseTimer = 0.14;
      const target = hit || menuEl;
      const interactive = this.findInteractive(target);
      const clickTarget = interactive || target;

      if (clickTarget instanceof HTMLInputElement && clickTarget.type === 'range') {
        this.activeSlider = clickTarget;
        this.setSliderFromCursor(clickTarget);
      } else {
        this.dragging = true;
        this.dragStartX = this.x;
        this.dragStartY = this.y;
        this.dragTarget = clickTarget;
        this.dispatchPointer('pointerdown', clickTarget, 1);
        this.dispatchMouse('mousedown', clickTarget, 1);
      }
    }

    // A button released -> pointerup / mouseup + click if short tap
    if (inp.aReleased) {
      if (this.activeSlider) {
        this.setSliderFromCursor(this.activeSlider);
        this.activeSlider.dispatchEvent(new Event('change', { bubbles: true }));
        this.activeSlider = null;
      } else if (this.dragging) {
        const movedDist = Math.hypot(this.x - this.dragStartX, this.y - this.dragStartY);
        const upTarget = hit || this.dragTarget || menuEl;
        this.dispatchPointer('pointerup', upTarget, 0);
        this.dispatchMouse('mouseup', upTarget, 0);

        if (movedDist < 12 && this.dragTarget) {
          const clickEl = this.findInteractive(this.dragTarget) || this.dragTarget;
          if (clickEl instanceof HTMLElement) {
            if (clickEl.tagName === 'INPUT' || clickEl.tagName === 'TEXTAREA' || clickEl.tagName === 'SELECT') {
              clickEl.focus();
            }
            clickEl.click();
          } else {
            this.dispatchMouse('click', clickEl, 0);
          }
        }
        this.dragging = false;
        this.dragTarget = null;
      }
    }

    // X or Y button -> synthetic right-click (contextmenu) for quick-equip / secondary action
    if ((inp.xPressed || inp.yPressed) && hit) {
      this.pulseTimer = 0.12;
      const target = this.findInteractive(hit) || hit;
      target.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: this.x,
          clientY: this.y,
          button: 2,
          buttons: 2
        })
      );
    }

    if (this.pulseTimer > 0) this.pulseTimer = Math.max(0, this.pulseTimer - safeDt);
    const isInteractiveNow = !!this.findInteractive(hit);
    this.applyTransform(isInteractiveNow, inp.aDown || this.pulseTimer > 0);

    return { closeRequested: false };
  }

  private setSliderFromCursor(slider: HTMLInputElement): void {
    const r = slider.getBoundingClientRect();
    if (r.width <= 0) return;
    const min = Number(slider.min || '0');
    const max = Number(slider.max || '100');
    const step = Number(slider.step || '1') || 1;
    const pct = Math.max(0, Math.min(1, (this.x - r.left) / r.width));
    const raw = min + pct * (max - min);
    const snapped = Math.round((raw - min) / step) * step + min;
    const clamped = Math.max(min, Math.min(max, snapped));
    if (String(clamped) !== slider.value) {
      slider.value = String(clamped);
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  private cycleNavTab(menuEl: HTMLElement, dir: number): void {
    const tabs = Array.from(menuEl.querySelectorAll('.game-nav-tab')) as HTMLButtonElement[];
    if (tabs.length < 2) return;
    let curIdx = tabs.findIndex((t) => t.classList.contains('active'));
    if (curIdx < 0) curIdx = 0;
    const nextIdx = (curIdx + dir + tabs.length) % tabs.length;
    tabs[nextIdx].click();
  }

  private snapInDirection(menuEl: HTMLElement, dx: number, dy: number): void {
    const candidates = Array.from(menuEl.querySelectorAll(INTERACTIVE_SELECTOR)) as Element[];
    let bestEl: Element | null = null;
    let bestScore = Infinity;

    for (const el of candidates) {
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) continue;
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const vx = cx - this.x;
      const vy = cy - this.y;
      const dist = Math.hypot(vx, vy);
      if (dist < 10) continue;
      const dot = (vx * dx + vy * dy) / dist;
      if (dot < 0.45) continue;
      // Prefer elements aligned closely along the chosen direction
      const score = dist * (1.8 - dot);
      if (score < bestScore) {
        bestScore = score;
        bestEl = el;
      }
    }

    if (bestEl) {
      const r = bestEl.getBoundingClientRect();
      this.x = Math.max(6, Math.min(window.innerWidth - 6, r.left + r.width * 0.5));
      this.y = Math.max(6, Math.min(window.innerHeight - 6, r.top + r.height * 0.5));
      if (bestEl instanceof HTMLElement) {
        bestEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    } else {
      // Gentle nudge if no snap target found in that direction
      this.x = Math.max(6, Math.min(window.innerWidth - 6, this.x + dx * 38));
      this.y = Math.max(6, Math.min(window.innerHeight - 6, this.y + dy * 38));
    }
  }

  private findInteractive(el: Element | null): Element | null {
    if (!el) return null;
    try {
      return el.closest(INTERACTIVE_SELECTOR);
    } catch {
      return null;
    }
  }

  private findScrollable(start: Element | null, fallback: HTMLElement): HTMLElement | null {
    let cur: Element | null = start;
    while (cur && cur !== document.body) {
      if (cur instanceof HTMLElement) {
        const st = window.getComputedStyle(cur);
        const oy = st.overflowY;
        const ox = st.overflowX;
        const canY = (oy === 'auto' || oy === 'scroll') && cur.scrollHeight > cur.clientHeight + 2;
        const canX = (ox === 'auto' || ox === 'scroll') && cur.scrollWidth > cur.clientWidth + 2;
        if (canY || canX) return cur;
      }
      cur = cur.parentElement;
    }
    return fallback.scrollHeight > fallback.clientHeight + 2 ? fallback : null;
  }

  private updateHover(hit: Element | null): void {
    if (hit !== this.hoveredEl) {
      if (this.hoveredEl) {
        this.dispatchMouse('mouseout', this.hoveredEl, 0);
        this.dispatchPointer('pointerout', this.hoveredEl, 0);
        this.dispatchMouse('mouseleave', this.hoveredEl, 0);
        this.dispatchPointer('pointerleave', this.hoveredEl, 0);
      }
      this.hoveredEl = hit;
      if (hit) {
        this.dispatchMouse('mouseover', hit, 0);
        this.dispatchPointer('pointerover', hit, 0);
        this.dispatchMouse('mouseenter', hit, 0);
        this.dispatchPointer('pointerenter', hit, 0);
      }
    }
    if (hit) {
      this.dispatchPointer('pointermove', hit, this.dragging ? 1 : 0);
      this.dispatchMouse('mousemove', hit, this.dragging ? 1 : 0);
    }
  }

  private clearHover(): void {
    if (this.hoveredEl) {
      this.dispatchMouse('mouseout', this.hoveredEl, 0);
      this.dispatchPointer('pointerout', this.hoveredEl, 0);
      this.hoveredEl = null;
    }
  }

  private cancelDrag(): void {
    if (this.dragTarget) {
      this.dispatchPointer('pointercancel', this.dragTarget, 0);
    }
    this.dragging = false;
    this.dragTarget = null;
  }

  private dispatchPointer(type: string, target: EventTarget, buttons: number): void {
    try {
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: type !== 'pointerenter' && type !== 'pointerleave',
          cancelable: true,
          clientX: this.x,
          clientY: this.y,
          pointerId: 91,
          pointerType: 'mouse',
          isPrimary: true,
          button: buttons ? 0 : 0,
          buttons
        })
      );
    } catch {
      /* ignore */
    }
  }

  private dispatchMouse(type: string, target: EventTarget, buttons: number): void {
    try {
      target.dispatchEvent(
        new MouseEvent(type, {
          bubbles: type !== 'mouseenter' && type !== 'mouseleave',
          cancelable: true,
          clientX: this.x,
          clientY: this.y,
          button: 0,
          buttons
        })
      );
    } catch {
      /* ignore */
    }
  }

  private applyTransform(hoverInteractive: boolean, pressed: boolean): void {
    this.el.style.transform = `translate3d(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px, 0)`;
    const scale = pressed ? 0.8 : hoverInteractive ? 1.16 : 1.0;
    this.ring.style.transform = `scale(${scale})`;
    if (pressed) {
      this.ring.style.borderColor = '#ffffff';
      this.ring.style.boxShadow = '0 0 11px rgba(255, 255, 255, 0.85), 0 0 0 1px rgba(8, 10, 18, 0.8)';
    } else if (hoverInteractive) {
      this.ring.style.borderColor = '#7fe0ff';
      this.ring.style.boxShadow = '0 0 10px rgba(127, 224, 255, 0.65), 0 0 0 1px rgba(8, 10, 18, 0.78)';
    } else {
      this.ring.style.borderColor = 'rgba(242, 193, 78, 0.92)';
      this.ring.style.boxShadow = '0 0 8px rgba(242, 193, 78, 0.45), 0 0 0 1px rgba(8, 10, 18, 0.72)';
    }
  }

  public destroy(): void {
    this.setVisible(false);
    if (this.el.parentElement) {
      this.el.parentElement.removeChild(this.el);
    }
  }
}
