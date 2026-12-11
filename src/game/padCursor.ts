/**
 * Compact Destiny 2-style Controller Menu Cursor + Cross-Platform Input Overlays.
 * - Sleek 18px glowing ring + 3px center dot (floats above every modal).
 * - Smooth analog Left Stick movement with gentle magnetic friction slowdown over clickable UI.
 * - Right Stick scrolls the hovered scrollable panel (or #menu).
 * - Synthetic Pointer/Mouse hover events so inventory tooltips & popovers appear seamlessly.
 * - Confirm (A / ✕) clicks, drags inventory items/sliders, focuses text inputs AND opens a
 *   compact Controller On-Screen Keyboard (OSK) for 100% cross-platform typing (PC, iOS, Android,
 *   Steam Deck, Console/TV), and opens a custom Controller Select Picker for <select> dropdowns.
 * - Attack/Use (X/Y or □/△) dispatches contextmenu (quick-equip / secondary item action).
 * - LB/RB (L1/R1) cycles top menu navigation tabs (.game-nav-tab).
 * - D-pad snaps cleanly to the nearest interactive control in that direction (or navigates OSK/Select).
 */

import { resolvePadPrompts, type PadPrompts } from './gamepadProfiles';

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
  startPressed?: boolean;
  dpadLeft: boolean;
  dpadRight: boolean;
  dpadUp: boolean;
  dpadDown: boolean;
}

export interface PadCursorResult {
  closeRequested: boolean;
  overlayConsumedStart: boolean;
}

const INTERACTIVE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[role="button"]',
  '.game-nav-tab',
  '.universal-picker-tab',
  '.universal-picker-tile',
  '.slot',
  '.bag-item',
  '.inv-item',
  '.eq-slot',
  '.ring-slot',
  '.flask-slot',
  '.grid-item',
  '.forge-orb-tile',
  '.rune-tile',
  '.stash-item',
  '.item-card',
  '.mp-card',
  '.tree-node',
  '.craft-orb',
  '[data-item-id]',
  'g[data-node]'
].join(',');

const TEXT_INPUT_TYPES = new Set(['', 'text', 'password', 'search', 'email', 'url', 'tel', 'number']);

const OSK_ROWS_LOWER: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '-'],
  ['SHIFT', 'z', 'x', 'c', 'v', 'b', 'n', 'm', '_', 'BKSP'],
  ['SYM', 'SPACE', 'CLEAR', 'DONE']
];

const OSK_ROWS_UPPER: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '-'],
  ['SHIFT', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '_', 'BKSP'],
  ['SYM', 'SPACE', 'CLEAR', 'DONE']
];

const OSK_ROWS_SYM: string[][] = [
  ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'],
  ['-', '_', '=', '+', '[', ']', '{', '}', '\\', '|'],
  [';', ':', "'", '"', ',', '.', '<', '>', '/', '?'],
  ['ABC', '`', '~', '1', '2', '3', '4', '5', '6', 'BKSP'],
  ['ABC', 'SPACE', 'CLEAR', 'DONE']
];

const OSK_ROWS_NUM: string[][] = [
  ['1', '2', '3', '4', '5'],
  ['6', '7', '8', '9', '0'],
  ['-', '.', 'CLEAR', 'BKSP', 'DONE']
];

function isTextInputEl(el: Element | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
  if (el instanceof HTMLInputElement) {
    if (el.readOnly || el.disabled) return false;
    const t = (el.type || 'text').toLowerCase();
    return TEXT_INPUT_TYPES.has(t);
  }
  return false;
}

export class ControllerMenuCursor {
  private el: HTMLDivElement;
  private ring: HTMLDivElement;
  private dot: HTMLDivElement;

  private prompts: PadPrompts = resolvePadPrompts('', 'auto');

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

  // On-Screen Keyboard (OSK) state for controller typing on all platforms
  private oskEl: HTMLDivElement | null = null;
  private oskInput: HTMLInputElement | HTMLTextAreaElement | null = null;
  private oskPreviewEl: HTMLDivElement | null = null;
  private oskGridEl: HTMLDivElement | null = null;
  private oskHintEl: HTMLDivElement | null = null;
  private oskRevealBtn: HTMLButtonElement | null = null;
  private oskMode: 'lower' | 'upper' | 'sym' | 'num' = 'lower';
  private oskRevealPassword = false;
  private oskRow = 1;
  private oskCol = 0;
  private oskKeyButtons: HTMLButtonElement[][] = [];
  private oskInputSyncHandler: (() => void) | null = null;
  private oskKeydownSyncHandler: ((e: Event) => void) | null = null;

  // Custom Select Picker overlay state for <select> elements on controller
  private selectEl: HTMLDivElement | null = null;
  private selectTarget: HTMLSelectElement | null = null;
  private selectListEl: HTMLDivElement | null = null;
  private selectItems: HTMLButtonElement[] = [];
  private selectIdx = 0;
  private cursorSpeedMult = 1.0;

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
      zIndex: '2147483640',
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

  public setPrompts(prompts: PadPrompts): void {
    this.prompts = prompts;
    if (this.oskHintEl) {
      this.oskHintEl.textContent = this.formatOskHint();
    }
  }

  public setCursorSpeed(mult: number): void {
    this.cursorSpeedMult = Math.max(0.4, Math.min(2.2, Number.isFinite(mult) ? mult : 1.0));
  }

  public isOverlayOpen(): boolean {
    return !!(this.oskEl || this.selectEl);
  }

  public setVisible(show: boolean, menuEl?: HTMLElement | null): void {
    if (this.visible === show) return;
    this.visible = show;
    if (show) {
      if (menuEl && !menuEl.hidden) {
        const r = menuEl.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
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
      this.closeOsk(false);
      this.closeSelectPicker();
      this.el.style.display = 'none';
    }
  }

  public isVisible(): boolean {
    return this.visible;
  }

  public update(dt: number, menuEl: HTMLElement, inp: PadMenuInput): PadCursorResult {
    if (!this.visible) this.setVisible(true, menuEl);

    const safeDt = Math.min(0.05, Math.max(0.004, dt || 1 / 60));

    // Close stale overlays if their bound target element was removed from DOM
    if (this.oskInput && !document.contains(this.oskInput)) {
      this.closeOsk(false);
    }
    if (this.selectTarget && !document.contains(this.selectTarget)) {
      this.closeSelectPicker();
    }

    // If OSK overlay is open, route D-pad & shortcuts to it while still letting Left Stick cursor click keys
    if (this.oskEl && this.oskInput) {
      return this.updateOskMode(safeDt, inp);
    }

    // If Select Picker overlay is open, route D-pad / Confirm / Cancel to it
    if (this.selectEl && this.selectTarget) {
      return this.updateSelectMode(safeDt, inp);
    }

    // Cancel (B / ○) closes active drag, universal picker, blurs focused input, or requests menu close
    if (inp.bPressed) {
      if (this.dragging) {
        this.cancelDrag();
        return { closeRequested: false, overlayConsumedStart: false };
      }
      const pickerClose = document.querySelector('.universal-picker-modal .universal-picker-close') as HTMLButtonElement | null;
      if (pickerClose) {
        pickerClose.click();
        return { closeRequested: false, overlayConsumedStart: false };
      }
      const active = document.activeElement as HTMLElement | null;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) {
        active.blur();
        return { closeRequested: false, overlayConsumedStart: false };
      }
      return { closeRequested: true, overlayConsumedStart: false };
    }

    // LB / RB (L1 / R1) cycles universal picker tabs if open, otherwise top navigation tabs (.game-nav-tab)
    if (inp.lbPressed || inp.rbPressed) {
      const pickerModal = document.querySelector('.universal-picker-modal') as HTMLElement | null;
      if (pickerModal) {
        this.cycleUniversalPickerTab(pickerModal, inp.rbPressed ? 1 : -1);
      } else {
        this.cycleNavTab(menuEl, inp.rbPressed ? 1 : -1);
      }
    }

    // D-pad snaps cursor cleanly toward nearest interactive element
    if (inp.dpadLeft || inp.dpadRight || inp.dpadUp || inp.dpadDown) {
      const dx = (inp.dpadRight ? 1 : 0) - (inp.dpadLeft ? 1 : 0);
      const dy = (inp.dpadDown ? 1 : 0) - (inp.dpadUp ? 1 : 0);
      this.snapInDirection(menuEl, dx, dy);
    }

    // Left stick movement with smooth quadratic acceleration + magnetic friction over interactive UI
    this.moveCursorByStick(safeDt, inp.lx, inp.ly, !this.dragging);

    // Right stick scrolls hovered scrollable panel (or #menu)
    this.scrollByRightStick(safeDt, inp.rx, inp.ry, menuEl);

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

    // Confirm (A / ✕) pressed
    if (inp.aPressed) {
      this.pulseTimer = 0.14;
      const target = hit || menuEl;
      const interactive = this.findInteractive(target);
      const clickTarget = interactive || target;

      if (clickTarget instanceof HTMLInputElement && clickTarget.type === 'range') {
        this.activeSlider = clickTarget;
        this.setSliderFromCursor(clickTarget);
      } else if (isTextInputEl(clickTarget)) {
        // Immediately focus AND open Controller On-Screen Keyboard (never swallowed by stick drift!)
        this.focusAndOpenOsk(clickTarget);
      } else if (clickTarget instanceof HTMLSelectElement) {
        // Open custom Controller Select Picker (native <select> popups ignore synthetic clicks)
        this.openSelectPicker(clickTarget);
      } else if (clickTarget instanceof HTMLInputElement && (clickTarget.type === 'checkbox' || clickTarget.type === 'radio')) {
        clickTarget.focus();
        clickTarget.click();
      } else {
        this.dragging = true;
        this.dragStartX = this.x;
        this.dragStartY = this.y;
        this.dragTarget = clickTarget;
        this.dispatchPointer('pointerdown', clickTarget, 1);
        this.dispatchMouse('mousedown', clickTarget, 1);
      }
    }

    // Confirm (A / ✕) released -> pointerup / mouseup + click if short tap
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

        if (movedDist < 16 && this.dragTarget) {
          const clickEl = this.findInteractive(this.dragTarget) || this.dragTarget;
          if (isTextInputEl(clickEl)) {
            this.focusAndOpenOsk(clickEl);
          } else if (clickEl instanceof HTMLSelectElement) {
            this.openSelectPicker(clickEl);
          } else if (clickEl instanceof HTMLElement) {
            clickEl.click();
          } else {
            this.dispatchMouse('click', clickEl, 0);
          }
        }
        this.dragging = false;
        this.dragTarget = null;
      }
    }

    // Attack / Use (X/Y or □/△) -> synthetic right-click (contextmenu) for quick-equip / secondary action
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

    return { closeRequested: false, overlayConsumedStart: false };
  }

  /* ==================== On-Screen Keyboard (OSK) ==================== */

  private formatOskHint(): string {
    const p = this.prompts;
    return `${p.confirm} Type · ${p.attack} Backspace · ${p.use} Space · ${p.lb} Shift · ${p.rb} Symbols · ${p.start} Submit · ${p.cancel} Close (Physical keyboard also works)`;
  }

  private focusAndOpenOsk(target: HTMLInputElement | HTMLTextAreaElement): void {
    this.dragging = false;
    this.dragTarget = null;
    try {
      target.focus({ preventScroll: false });
      if (target instanceof HTMLInputElement && target.type !== 'number') {
        const end = target.value.length;
        target.setSelectionRange(end, end);
      } else if (target instanceof HTMLTextAreaElement) {
        const end = target.value.length;
        target.setSelectionRange(end, end);
      }
    } catch {
      /* ignore selection errors */
    }
    this.openOsk(target);
  }

  private openOsk(target: HTMLInputElement | HTMLTextAreaElement): void {
    if (this.oskInput === target && this.oskEl) {
      this.updateOskPreview();
      return;
    }
    this.closeOsk(false);
    this.closeSelectPicker();

    this.oskInput = target;
    const isNumeric = target instanceof HTMLInputElement && target.type === 'number';
    this.oskMode = isNumeric ? 'num' : 'lower';
    this.oskRevealPassword = false;
    this.oskRow = isNumeric ? 0 : 1;
    this.oskCol = 0;

    const wrap = document.createElement('div');
    wrap.id = 'pad-osk-overlay';
    Object.assign(wrap.style, {
      position: 'fixed',
      left: '50%',
      bottom: '12px',
      transform: 'translateX(-50%)',
      width: 'min(620px, calc(100vw - 20px))',
      background: 'rgba(13, 17, 29, 0.97)',
      border: `1.5px solid ${this.prompts.accentColor}`,
      borderRadius: '10px',
      padding: '10px 12px',
      boxShadow: '0 14px 40px rgba(0, 0, 0, 0.78)',
      zIndex: '2147483630',
      color: '#eef0f7',
      fontFamily: 'inherit',
      userSelect: 'none'
    });

    // Header row: field title + show/hide for password + close button
    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '8px',
      marginBottom: '6px'
    });

    const title = document.createElement('div');
    title.style.fontSize = '12px';
    title.style.fontWeight = '700';
    title.style.color = this.prompts.accentColor;
    title.textContent = target.placeholder || target.getAttribute('aria-label') || 'Text Input';
    header.appendChild(title);

    const headerActions = document.createElement('div');
    headerActions.style.display = 'flex';
    headerActions.style.gap = '6px';

    if (target instanceof HTMLInputElement && target.type === 'password') {
      const revBtn = document.createElement('button');
      revBtn.type = 'button';
      revBtn.textContent = 'Show';
      Object.assign(revBtn.style, {
        padding: '2px 8px',
        fontSize: '11px',
        borderRadius: '5px',
        border: '1px solid rgba(255,255,255,0.22)',
        background: 'rgba(255,255,255,0.08)',
        color: '#eef0f7',
        cursor: 'pointer'
      });
      revBtn.onclick = () => {
        this.oskRevealPassword = !this.oskRevealPassword;
        revBtn.textContent = this.oskRevealPassword ? 'Hide' : 'Show';
        this.updateOskPreview();
      };
      this.oskRevealBtn = revBtn;
      headerActions.appendChild(revBtn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = 'Close';
    Object.assign(closeBtn.style, {
      padding: '2px 8px',
      fontSize: '11px',
      borderRadius: '5px',
      border: '1px solid rgba(255,255,255,0.22)',
      background: 'rgba(255,255,255,0.08)',
      color: '#eef0f7',
      cursor: 'pointer'
    });
    closeBtn.onclick = () => this.closeOsk(false);
    headerActions.appendChild(closeBtn);
    header.appendChild(headerActions);
    wrap.appendChild(header);

    // Live input value preview box
    const preview = document.createElement('div');
    Object.assign(preview.style, {
      minHeight: '32px',
      padding: '6px 10px',
      marginBottom: '8px',
      borderRadius: '6px',
      background: 'rgba(5, 8, 16, 0.88)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      fontSize: '14px',
      letterSpacing: '0.03em',
      color: '#ffffff',
      overflowX: 'auto',
      whiteSpace: 'nowrap'
    });
    this.oskPreviewEl = preview;
    wrap.appendChild(preview);

    // Keyboard grid container
    const grid = document.createElement('div');
    grid.style.display = 'flex';
    grid.style.flexDirection = 'column';
    grid.style.gap = '4px';
    this.oskGridEl = grid;
    wrap.appendChild(grid);

    // Prompt hint footer
    const hint = document.createElement('div');
    Object.assign(hint.style, {
      marginTop: '7px',
      fontSize: '10px',
      color: 'rgba(205, 214, 244, 0.78)',
      textAlign: 'center',
      lineHeight: '1.35'
    });
    hint.textContent = this.formatOskHint();
    this.oskHintEl = hint;
    wrap.appendChild(hint);

    this.oskEl = wrap;
    document.body.appendChild(wrap);

    // Keep synced with physical keyboard typing & Enter submission
    this.oskInputSyncHandler = () => this.updateOskPreview();
    this.oskKeydownSyncHandler = (e: Event) => {
      const ke = e as KeyboardEvent;
      if (ke.key === 'Enter' && !(target instanceof HTMLTextAreaElement)) {
        this.closeOsk(false);
      } else if (ke.key === 'Escape') {
        this.closeOsk(false);
      }
    };
    target.addEventListener('input', this.oskInputSyncHandler);
    target.addEventListener('keydown', this.oskKeydownSyncHandler);

    this.renderOskGrid();
    this.updateOskPreview();
  }

  private getOskRows(): string[][] {
    if (this.oskMode === 'num') return OSK_ROWS_NUM;
    if (this.oskMode === 'upper') return OSK_ROWS_UPPER;
    if (this.oskMode === 'sym') return OSK_ROWS_SYM;
    return OSK_ROWS_LOWER;
  }

  private renderOskGrid(): void {
    if (!this.oskGridEl) return;
    this.oskGridEl.innerHTML = '';
    this.oskKeyButtons = [];

    const rows = this.getOskRows();
    if (this.oskRow >= rows.length) this.oskRow = rows.length - 1;
    if (this.oskCol >= rows[this.oskRow].length) this.oskCol = rows[this.oskRow].length - 1;

    rows.forEach((rowKeys, rIdx) => {
      const rowEl = document.createElement('div');
      rowEl.style.display = 'flex';
      rowEl.style.gap = '4px';
      const rowBtns: HTMLButtonElement[] = [];

      rowKeys.forEach((keyVal, cIdx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.oskKey = keyVal;
        b.dataset.oskRow = String(rIdx);
        b.dataset.oskCol = String(cIdx);
        const label =
          keyVal === 'BKSP'
            ? '⌫'
            : keyVal === 'SHIFT'
              ? this.oskMode === 'upper'
                ? '⇧ ON'
                : '⇧'
              : keyVal === 'SYM'
                ? '#+='
                : keyVal === 'SPACE'
                  ? 'Space'
                  : keyVal === 'CLEAR'
                    ? 'Clear'
                    : keyVal === 'DONE'
                      ? 'Done / Enter'
                      : keyVal;
        b.textContent = label;

        const flexGrow =
          keyVal === 'SPACE'
            ? '3'
            : keyVal === 'DONE'
              ? '2.2'
              : keyVal === 'SHIFT' || keyVal === 'BKSP' || keyVal === 'CLEAR' || keyVal === 'SYM' || keyVal === 'ABC'
                ? '1.45'
                : '1';

        Object.assign(b.style, {
          flex: `${flexGrow} 1 0`,
          minHeight: '34px',
          padding: '4px 3px',
          borderRadius: '6px',
          border: '1px solid rgba(255,255,255,0.16)',
          background: keyVal === 'DONE' ? 'rgba(68, 168, 108, 0.36)' : 'rgba(255,255,255,0.07)',
          color: '#eef0f7',
          fontSize: keyVal.length > 1 ? '11px' : '14px',
          fontWeight: keyVal === 'DONE' ? '700' : '600',
          cursor: 'pointer',
          transition: 'background 70ms ease, border-color 70ms ease'
        });

        b.onclick = () => {
          this.oskRow = rIdx;
          this.oskCol = cIdx;
          this.highlightOskSelection();
          this.pressOskKey(keyVal);
        };

        rowEl.appendChild(b);
        rowBtns.push(b);
      });

      this.oskGridEl!.appendChild(rowEl);
      this.oskKeyButtons.push(rowBtns);
    });

    this.highlightOskSelection();
  }

  private highlightOskSelection(): void {
    for (let r = 0; r < this.oskKeyButtons.length; r++) {
      const row = this.oskKeyButtons[r];
      for (let c = 0; c < row.length; c++) {
        const b = row[c];
        const sel = r === this.oskRow && c === this.oskCol;
        const isDone = b.dataset.oskKey === 'DONE';
        b.style.borderColor = sel ? this.prompts.accentColor : 'rgba(255,255,255,0.16)';
        b.style.background = sel
          ? 'rgba(242, 193, 78, 0.28)'
          : isDone
            ? 'rgba(68, 168, 108, 0.36)'
            : 'rgba(255,255,255,0.07)';
        b.style.boxShadow = sel ? `0 0 0 1px ${this.prompts.accentColor}` : 'none';
      }
    }
  }

  private updateOskPreview(): void {
    if (!this.oskPreviewEl || !this.oskInput) return;
    const raw = this.oskInput.value || '';
    const isPass = this.oskInput instanceof HTMLInputElement && this.oskInput.type === 'password';
    const shown = isPass && !this.oskRevealPassword ? '•'.repeat(raw.length) : raw;
    this.oskPreviewEl.textContent = shown ? `${shown}▏` : '▏';
    this.oskPreviewEl.scrollLeft = this.oskPreviewEl.scrollWidth;
  }

  private pressOskKey(keyVal: string): void {
    const target = this.oskInput;
    if (!target) return;

    if (keyVal === 'SHIFT') {
      this.oskMode = this.oskMode === 'upper' ? 'lower' : 'upper';
      this.renderOskGrid();
      return;
    }
    if (keyVal === 'SYM') {
      this.oskMode = 'sym';
      this.renderOskGrid();
      return;
    }
    if (keyVal === 'ABC') {
      this.oskMode = 'lower';
      this.renderOskGrid();
      return;
    }
    if (keyVal === 'DONE') {
      this.closeOsk(true);
      return;
    }

    const maxLen = target.maxLength > 0 ? target.maxLength : 512;
    let val = target.value || '';

    if (keyVal === 'BKSP') {
      val = val.slice(0, -1);
    } else if (keyVal === 'CLEAR') {
      val = '';
    } else if (keyVal === 'SPACE') {
      if (val.length < maxLen) val += ' ';
    } else {
      if (val.length < maxLen) val += keyVal;
    }

    target.value = val;
    target.dispatchEvent(new Event('input', { bubbles: true }));
    this.updateOskPreview();
    try {
      target.focus({ preventScroll: true });
    } catch {
      /* ignore */
    }
  }

  private closeOsk(submitEnter: boolean): void {
    const target = this.oskInput;
    if (target && this.oskInputSyncHandler) {
      target.removeEventListener('input', this.oskInputSyncHandler);
    }
    if (target && this.oskKeydownSyncHandler) {
      target.removeEventListener('keydown', this.oskKeydownSyncHandler);
    }
    this.oskInputSyncHandler = null;
    this.oskKeydownSyncHandler = null;
    this.oskInput = null;
    this.oskPreviewEl = null;
    this.oskGridEl = null;
    this.oskHintEl = null;
    this.oskRevealBtn = null;
    this.oskKeyButtons = [];

    if (this.oskEl && this.oskEl.parentElement) {
      this.oskEl.parentElement.removeChild(this.oskEl);
    }
    this.oskEl = null;

    if (target && submitEnter) {
      target.dispatchEvent(new Event('change', { bubbles: true }));
      target.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          code: 'Enter',
          bubbles: true,
          cancelable: true
        })
      );
    }
  }

  private updateOskMode(safeDt: number, inp: PadMenuInput): PadCursorResult {
    // Allow cursor gliding across OSK keys too!
    this.moveCursorByStick(safeDt, inp.lx, inp.ly, true);
    const hit = document.elementFromPoint(this.x, this.y);
    const hitOskBtn = hit ? (hit.closest('[data-osk-key]') as HTMLButtonElement | null) : null;
    if (hitOskBtn && this.oskEl && this.oskEl.contains(hitOskBtn)) {
      const r = Number(hitOskBtn.dataset.oskRow);
      const c = Number(hitOskBtn.dataset.oskCol);
      if (Number.isFinite(r) && Number.isFinite(c) && (r !== this.oskRow || c !== this.oskCol)) {
        this.oskRow = r;
        this.oskCol = c;
        this.highlightOskSelection();
      }
    }

    // D-pad grid navigation
    const rows = this.getOskRows();
    if (inp.dpadUp) {
      this.oskRow = (this.oskRow - 1 + rows.length) % rows.length;
      this.oskCol = Math.min(this.oskCol, rows[this.oskRow].length - 1);
      this.highlightOskSelection();
      this.snapCursorToOskSelection();
    } else if (inp.dpadDown) {
      this.oskRow = (this.oskRow + 1) % rows.length;
      this.oskCol = Math.min(this.oskCol, rows[this.oskRow].length - 1);
      this.highlightOskSelection();
      this.snapCursorToOskSelection();
    } else if (inp.dpadLeft) {
      const len = rows[this.oskRow].length;
      this.oskCol = (this.oskCol - 1 + len) % len;
      this.highlightOskSelection();
      this.snapCursorToOskSelection();
    } else if (inp.dpadRight) {
      const len = rows[this.oskRow].length;
      this.oskCol = (this.oskCol + 1) % len;
      this.highlightOskSelection();
      this.snapCursorToOskSelection();
    }

    // Fast controller shortcuts
    if (inp.bPressed) {
      this.closeOsk(false);
      return { closeRequested: false, overlayConsumedStart: false };
    }
    if (inp.startPressed) {
      this.closeOsk(true);
      return { closeRequested: false, overlayConsumedStart: true };
    }
    if (inp.xPressed) {
      this.pressOskKey('BKSP');
    }
    if (inp.yPressed && this.oskMode !== 'num') {
      this.pressOskKey('SPACE');
    }
    if (inp.lbPressed && this.oskMode !== 'num') {
      this.pressOskKey('SHIFT');
    }
    if (inp.rbPressed && this.oskMode !== 'num') {
      this.pressOskKey(this.oskMode === 'sym' ? 'ABC' : 'SYM');
    }

    // Confirm (A / ✕) presses hovered button inside OSK (Show/Close/key) or current highlighted OSK key
    if (inp.aPressed) {
      this.pulseTimer = 0.12;
      const hitBtn = hit ? (hit.closest('button') as HTMLButtonElement | null) : null;
      if (hitBtn && this.oskEl && this.oskEl.contains(hitBtn)) {
        hitBtn.click();
      } else {
        const keyVal = rows[this.oskRow]?.[this.oskCol];
        if (keyVal) this.pressOskKey(keyVal);
      }
    }

    if (this.pulseTimer > 0) this.pulseTimer = Math.max(0, this.pulseTimer - safeDt);
    this.applyTransform(!!(hit && hit.closest('button')), inp.aDown || this.pulseTimer > 0);
    return { closeRequested: false, overlayConsumedStart: !!inp.startPressed };
  }

  private snapCursorToOskSelection(): void {
    const btn = this.oskKeyButtons[this.oskRow]?.[this.oskCol];
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      this.x = r.left + r.width * 0.5;
      this.y = r.top + r.height * 0.5;
    }
  }

  /* ==================== Controller Select Picker ==================== */

  private openSelectPicker(sel: HTMLSelectElement): void {
    this.closeOsk(false);
    this.closeSelectPicker();
    this.selectTarget = sel;
    this.selectIdx = Math.max(0, sel.selectedIndex);

    const wrap = document.createElement('div');
    wrap.id = 'pad-select-overlay';
    Object.assign(wrap.style, {
      position: 'fixed',
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
      width: 'min(420px, calc(100vw - 28px))',
      maxHeight: 'min(360px, calc(100vh - 80px))',
      display: 'flex',
      flexDirection: 'column',
      background: 'rgba(13, 17, 29, 0.98)',
      border: `1.5px solid ${this.prompts.accentColor}`,
      borderRadius: '10px',
      padding: '10px 12px',
      boxShadow: '0 14px 40px rgba(0, 0, 0, 0.8)',
      zIndex: '2147483630',
      color: '#eef0f7'
    });

    const hdr = document.createElement('div');
    hdr.style.display = 'flex';
    hdr.style.justifyContent = 'space-between';
    hdr.style.alignItems = 'center';
    hdr.style.marginBottom = '8px';

    const title = document.createElement('strong');
    title.style.fontSize = '12px';
    title.style.color = this.prompts.accentColor;
    title.textContent = `Select Option (${this.prompts.confirm} Choose · ${this.prompts.cancel} Cancel)`;
    hdr.appendChild(title);

    const xBtn = document.createElement('button');
    xBtn.type = 'button';
    xBtn.textContent = 'Close';
    Object.assign(xBtn.style, {
      padding: '2px 8px',
      fontSize: '11px',
      borderRadius: '5px',
      border: '1px solid rgba(255,255,255,0.2)',
      background: 'rgba(255,255,255,0.08)',
      color: '#eef0f7',
      cursor: 'pointer'
    });
    xBtn.onclick = () => this.closeSelectPicker();
    hdr.appendChild(xBtn);
    wrap.appendChild(hdr);

    const list = document.createElement('div');
    Object.assign(list.style, {
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      paddingRight: '2px'
    });
    this.selectListEl = list;
    this.selectItems = [];

    Array.from(sel.options).forEach((opt, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.selIdx = String(idx);
      b.textContent = opt.textContent || opt.value;
      Object.assign(b.style, {
        textAlign: 'left',
        padding: '7px 10px',
        borderRadius: '6px',
        border: '1px solid rgba(255,255,255,0.14)',
        background: idx === this.selectIdx ? 'rgba(242, 193, 78, 0.24)' : 'rgba(255,255,255,0.06)',
        color: '#eef0f7',
        fontSize: '12px',
        cursor: 'pointer'
      });
      b.onclick = () => this.commitSelectOption(idx);
      list.appendChild(b);
      this.selectItems.push(b);
    });

    wrap.appendChild(list);
    this.selectEl = wrap;
    document.body.appendChild(wrap);
    this.highlightSelectOption();
  }

  private highlightSelectOption(): void {
    this.selectItems.forEach((b, i) => {
      const on = i === this.selectIdx;
      b.style.borderColor = on ? this.prompts.accentColor : 'rgba(255,255,255,0.14)';
      b.style.background = on ? 'rgba(242, 193, 78, 0.26)' : 'rgba(255,255,255,0.06)';
      if (on) b.scrollIntoView({ block: 'nearest' });
    });
  }

  private commitSelectOption(idx: number): void {
    const sel = this.selectTarget;
    if (sel && idx >= 0 && idx < sel.options.length) {
      sel.selectedIndex = idx;
      sel.value = sel.options[idx].value;
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    this.closeSelectPicker();
  }

  private closeSelectPicker(): void {
    if (this.selectEl && this.selectEl.parentElement) {
      this.selectEl.parentElement.removeChild(this.selectEl);
    }
    this.selectEl = null;
    this.selectTarget = null;
    this.selectListEl = null;
    this.selectItems = [];
  }

  private updateSelectMode(safeDt: number, inp: PadMenuInput): PadCursorResult {
    this.moveCursorByStick(safeDt, inp.lx, inp.ly, true);
    if (this.selectListEl) {
      this.scrollByRightStick(safeDt, inp.rx, inp.ry, this.selectListEl);
    }
    const hit = document.elementFromPoint(this.x, this.y);
    const hitOpt = hit ? (hit.closest('[data-sel-idx]') as HTMLButtonElement | null) : null;
    if (hitOpt && this.selectEl && this.selectEl.contains(hitOpt)) {
      const idx = Number(hitOpt.dataset.selIdx);
      if (Number.isFinite(idx) && idx !== this.selectIdx) {
        this.selectIdx = idx;
        this.highlightSelectOption();
      }
    }

    if (inp.bPressed) {
      this.closeSelectPicker();
      return { closeRequested: false, overlayConsumedStart: false };
    }
    if (inp.dpadUp && this.selectItems.length > 0) {
      this.selectIdx = (this.selectIdx - 1 + this.selectItems.length) % this.selectItems.length;
      this.highlightSelectOption();
    } else if (inp.dpadDown && this.selectItems.length > 0) {
      this.selectIdx = (this.selectIdx + 1) % this.selectItems.length;
      this.highlightSelectOption();
    }
    if (inp.aPressed) {
      this.pulseTimer = 0.12;
      const hitBtn = hit ? (hit.closest('button') as HTMLButtonElement | null) : null;
      if (hitBtn && this.selectEl && this.selectEl.contains(hitBtn)) {
        hitBtn.click();
      } else {
        this.commitSelectOption(this.selectIdx);
      }
    }

    if (this.pulseTimer > 0) this.pulseTimer = Math.max(0, this.pulseTimer - safeDt);
    this.applyTransform(!!(hit && hit.closest('button')), inp.aDown || this.pulseTimer > 0);
    return { closeRequested: false, overlayConsumedStart: !!inp.startPressed };
  }

  /* ==================== Core Cursor Helpers ==================== */

  private moveCursorByStick(safeDt: number, lx: number, ly: number, useFriction: boolean): void {
    const dead = 0.16;
    const mag = Math.hypot(lx, ly);
    if (mag <= dead) return;
    const overInteractive = useFriction && !!this.findInteractive(this.hoveredEl);
    const norm = Math.min(1, (mag - dead) / (1 - dead));
    const curve = norm * (0.42 + 0.58 * norm);
    const baseSpeed = 640 * this.cursorSpeedMult;
    const friction = overInteractive ? 0.5 : 1.0;
    const speed = baseSpeed * curve * friction;
    const ux = lx / mag;
    const uy = ly / mag;
    this.x = Math.max(6, Math.min(window.innerWidth - 6, this.x + ux * speed * safeDt));
    this.y = Math.max(6, Math.min(window.innerHeight - 6, this.y + uy * speed * safeDt));
  }

  private findTopVisiblePopup(): HTMLElement | null {
    const popupSelectors = [
      '.universal-picker-modal',
      '#item-popover',
      '#web-node-popover',
      '.spite-popover',
      '.modal-box',
      '.cmp-modal',
      '.popover',
      '[data-popover="true"]'
    ];
    let best: HTMLElement | null = null;
    let bestZ = -1;
    for (const sel of popupSelectors) {
      const els = document.querySelectorAll(sel);
      els.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        if (node.hidden) return;
        const st = window.getComputedStyle(node);
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return;
        const r = node.getBoundingClientRect();
        if (r.width < 12 || r.height < 12) return;
        const z = Number.parseInt(st.zIndex || '0', 10) || 0;
        if (!best || z >= bestZ) {
          best = node;
          bestZ = z;
        }
      });
    }
    return best;
  }

  private findScrollablePopup(popup: HTMLElement | null): HTMLElement | null {
    if (!popup) return null;
    const isScrollableEl = (el: HTMLElement): boolean => {
      const st = window.getComputedStyle(el);
      const canY = (st.overflowY === 'auto' || st.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2;
      const canX = (st.overflowX === 'auto' || st.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 2;
      return canY || canX;
    };
    if (isScrollableEl(popup)) return popup;
    const inner = popup.querySelectorAll('*');
    for (let i = 0; i < inner.length; i++) {
      const el = inner[i];
      if (el instanceof HTMLElement && isScrollableEl(el)) return el;
    }
    return popup.scrollHeight > popup.clientHeight + 2 ? popup : null;
  }

  private scrollByRightStick(safeDt: number, rx: number, ry: number, fallback: HTMLElement): void {
    const rDead = 0.2;
    if (Math.abs(ry) <= rDead && Math.abs(rx) <= rDead) return;
    const topPopup = this.findTopVisiblePopup();
    const popupScroller = this.findScrollablePopup(topPopup);
    // Prioritize scrolling an open green popup (item/web/spite popover) if hovered or visible & scrollable!
    const hoveredInPopup = !!(topPopup && this.hoveredEl && topPopup.contains(this.hoveredEl));
    const scroller =
      (hoveredInPopup && popupScroller) ||
      popupScroller ||
      this.findScrollable(this.hoveredEl, fallback);
    if (!scroller) return;
    const ryNorm = Math.abs(ry) > rDead ? Math.sign(ry) * ((Math.abs(ry) - rDead) / (1 - rDead)) : 0;
    const rxNorm = Math.abs(rx) > rDead ? Math.sign(rx) * ((Math.abs(rx) - rDead) / (1 - rDead)) : 0;
    scroller.scrollTop += ryNorm * 620 * safeDt;
    scroller.scrollLeft += rxNorm * 520 * safeDt;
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

  private cycleUniversalPickerTab(modalEl: HTMLElement, dir: number): void {
    const tabs = Array.from(modalEl.querySelectorAll('.universal-picker-tab')) as HTMLButtonElement[];
    if (tabs.length < 2) return;
    let curIdx = tabs.findIndex((t) => t.classList.contains('active'));
    if (curIdx < 0) curIdx = 0;
    const nextIdx = (curIdx + dir + tabs.length) % tabs.length;
    tabs[nextIdx].click();
  }

  private snapInDirection(menuEl: HTMLElement, dx: number, dy: number): void {
    const topPopup = this.findTopVisiblePopup();
    const popupScroller = this.findScrollablePopup(topPopup);
    // Search interactive controls inside universal picker or active popup first
    const forcePopupScope = !!(topPopup && topPopup.classList.contains('universal-picker-modal'));
    const searchRoot: ParentNode = topPopup && (forcePopupScope || (this.hoveredEl && topPopup.contains(this.hoveredEl))) ? topPopup : menuEl;
    const candidates = Array.from(searchRoot.querySelectorAll(INTERACTIVE_SELECTOR)) as Element[];
    if (topPopup && searchRoot === menuEl && !menuEl.contains(topPopup)) {
      candidates.push(...Array.from(topPopup.querySelectorAll(INTERACTIVE_SELECTOR)));
    }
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
    } else if (dy !== 0) {
      // No interactive target in vertical direction -> scroll active popup green menu or scrollable container!
      const scroller = popupScroller || this.findScrollable(this.hoveredEl, menuEl);
      if (scroller && scroller.scrollHeight > scroller.clientHeight + 2) {
        scroller.scrollTop += dy * 96;
      } else {
        this.y = Math.max(6, Math.min(window.innerHeight - 6, this.y + dy * 38));
      }
    } else {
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
          button: 0,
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
      this.ring.style.borderColor = this.prompts.accentColor || '#7fe0ff';
      this.ring.style.boxShadow = `0 0 10px ${this.prompts.accentColor || '#7fe0ff'}aa, 0 0 0 1px rgba(8, 10, 18, 0.78)`;
    } else {
      this.ring.style.borderColor = 'rgba(242, 193, 78, 0.92)';
      this.ring.style.boxShadow = '0 0 8px rgba(242, 193, 78, 0.45), 0 0 0 1px rgba(8, 10, 18, 0.72)';
    }
  }

  public destroy(): void {
    this.setVisible(false);
    this.closeOsk(false);
    this.closeSelectPicker();
    if (this.el.parentElement) {
      this.el.parentElement.removeChild(this.el);
    }
  }
}
