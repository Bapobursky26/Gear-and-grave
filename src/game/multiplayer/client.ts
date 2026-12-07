/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  APP_VERSION,
  COOP_PROTOCOL_VERSION,
  MULTIPLAYER_ENABLED,
  type ClientNetMessage,
  type CombatActionPayload,
  type CoopProgressPayload,
  type EnemyAttackPayload,
  type EnemyKilledPayload,
  type NetEnemyState,
  type NetMinionState,
  type PlayerPresence,
  type RoomStateSnapshot,
  type RoomSummary,
  type ServerNetMessage,
  type SharedGroundDrop,
  type TradeOfferPayload,
  type TradeSessionState
} from './protocol';
import { checkSemVerCompat } from '../version';

interface MotionSample {
  at: number; // local performance.now() timestamp
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: -1 | 1;
  aimAngle: number;
  onGround: boolean;
  roll: number;
  swing: number;
}

export interface InterpolatedRemoteState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: -1 | 1;
  aimAngle: number;
  onGround: boolean;
  roll: number;
  swing: number;
  walkT: number;
}

interface RemoteMotionTrack {
  zoneId: string;
  samples: MotionSample[];
  renderX: number;
  renderY: number;
  renderAim: number;
  walkT: number;
  forcedSwing: number;
  forcedAim: number;
  initialized: boolean;
}

const MP_SERVER_STORAGE_KEY = 'gg_mp_server_url';

function normalizeServerHttpBase(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  let candidate = trimmed;
  if (/^wss?:\/\//i.test(candidate)) {
    candidate = candidate.replace(/^wss:\/\//i, 'https://').replace(/^ws:\/\//i, 'http://');
  } else if (!/^https?:\/\//i.test(candidate)) {
    const isLocal = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?(\/|$)/i.test(candidate);
    candidate = `${isLocal ? 'http' : 'https'}://${candidate}`;
  }
  try {
    const u = new URL(candidate);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    return u.origin;
  } catch {
    return '';
  }
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private seenEvents = new Set<string>();
  private seq = 0;
  private lastMoveEmitAt = 0;
  private lastEnemySyncAt = 0;
  private customServerBase = '';
  private motionTracks = new Map<string, RemoteMotionTrack>();

  public connected = false;
  public connecting = false;
  public inRoom = false;
  public roomId = '';
  public localPlayerId = '';
  public leaderId = '';
  public localZoneId = 'hub';
  public snapshot: RoomStateSnapshot | null = null;
  public remotePlayers: Record<string, PlayerPresence> = {};
  public sharedDrops: Record<string, SharedGroundDrop> = {};
  public publicRooms: RoomSummary[] = [];
  public chatLog: { name: string; text: string; at: number }[] = [];
  public activeTrade: TradeSessionState | null = null;
  public playerCount = 1;
  public minPlayerLvl = 1;
  public combinedRarity = 0;
  public lastError = '';
  public serverProtocolVersion = '';
  public serverAppVersion = '';
  public protocolNotice = '';

  public onEvent?: (msg: ServerNetMessage) => void;

  constructor() {
    this.customServerBase = this.readInitialCustomServer();
  }

  private readInitialCustomServer(): string {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('server');
      if (q) {
        const norm = normalizeServerHttpBase(q);
        if (norm) return norm;
      }
    } catch {
      /* ignore URL parsing error */
    }
    try {
      const saved = window.localStorage.getItem(MP_SERVER_STORAGE_KEY);
      if (saved) {
        const norm = normalizeServerHttpBase(saved);
        if (norm) return norm;
      }
    } catch {
      /* ignore storage access error */
    }
    const envUrl = (import.meta as any)?.env?.VITE_MP_SERVER_URL;
    if (typeof envUrl === 'string' && envUrl.trim()) {
      const norm = normalizeServerHttpBase(envUrl);
      if (norm) return norm;
    }
    return '';
  }

  public getCustomServerUrl(): string {
    return this.customServerBase;
  }

  public setCustomServerUrl(raw: string): { ok: boolean; normalized: string; error?: string } {
    const trimmed = (raw || '').trim();
    if (!trimmed) {
      this.customServerBase = '';
      try {
        window.localStorage.removeItem(MP_SERVER_STORAGE_KEY);
      } catch {
        /* ignore */
      }
      this.disconnect();
      this.lastError = '';
      return { ok: true, normalized: '' };
    }
    const norm = normalizeServerHttpBase(trimmed);
    if (!norm) {
      return { ok: false, normalized: '', error: 'Enter a valid server address like https://your-app.onrender.com' };
    }
    this.customServerBase = norm;
    try {
      window.localStorage.setItem(MP_SERVER_STORAGE_KEY, norm);
    } catch {
      /* ignore */
    }
    this.disconnect();
    this.lastError = '';
    return { ok: true, normalized: norm };
  }

  public getResolvedHttpBase(): string {
    if (this.customServerBase) return this.customServerBase;
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return window.location.origin;
    }
    return '';
  }

  public getResolvedWsUrl(): string {
    const httpBase = this.getResolvedHttpBase();
    if (!httpBase) return '';
    return `${httpBase.replace(/^http/i, 'ws')}/ws/party`;
  }

  public isStaticHostLikely(): boolean {
    if (this.customServerBase) return false;
    if (window.location.protocol === 'file:') return true;
    const host = (window.location.hostname || '').toLowerCase();
    return (
      host.endsWith('.github.io') ||
      host.endsWith('.pages.dev') ||
      host.endsWith('.netlify.app') ||
      host.endsWith('.vercel.app')
    );
  }

  public async pingServer(): Promise<{
    ok: boolean;
    latencyMs?: number;
    rooms?: number;
    appVersion?: string;
    protocolVersion?: string;
    compatible?: boolean;
    error?: string;
  }> {
    const httpBase = this.getResolvedHttpBase();
    if (!httpBase) {
      return { ok: false, error: 'No server URL configured (offline file mode).' };
    }
    const started = performance.now();
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 25000);
      const r = await fetch(`${httpBase}/api/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!r.ok) {
        return { ok: false, error: `Server returned HTTP ${r.status}.` };
      }
      const data = await r.json();
      if (data && data.ok) {
        const srvProto = typeof data.protocolVersion === 'string' ? data.protocolVersion : '';
        const srvApp = typeof data.appVersion === 'string' ? data.appVersion : '';
        this.serverProtocolVersion = srvProto;
        this.serverAppVersion = srvApp;
        let compatible = true;
        if (srvProto) {
          const compat = checkSemVerCompat(COOP_PROTOCOL_VERSION, srvProto, 'Co-op protocol');
          compatible = compat.compatible;
          this.protocolNotice = compat.status === 'exact' ? '' : compat.message;
          if (!compat.compatible) {
            return {
              ok: false,
              latencyMs: Math.round(performance.now() - started),
              rooms: Number(data.rooms) || 0,
              appVersion: srvApp,
              protocolVersion: srvProto,
              compatible: false,
              error: compat.message
            };
          }
        }
        return {
          ok: true,
          latencyMs: Math.round(performance.now() - started),
          rooms: Number(data.rooms) || 0,
          appVersion: srvApp,
          protocolVersion: srvProto,
          compatible
        };
      }
      return { ok: false, error: 'Unexpected response from server (not a Gear & Grave Node server).' };
    } catch {
      return {
        ok: false,
        error: this.isStaticHostLikely()
          ? 'This static host has no Node multiplayer server. Deploy the repo to Render/Railway or paste your server URL below.'
          : 'Could not reach server. If using a free Render/Railway server, wait 20–30s for wake-up and try again.'
      };
    }
  }

  public isEnabled(): boolean {
    return MULTIPLAYER_ENABLED;
  }

  private ensureSocket(onOpenAction?: () => void): void {
    if (!MULTIPLAYER_ENABLED) return;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      onOpenAction?.();
      return;
    }
    if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
      if (onOpenAction) {
        const prev = this.ws.onopen;
        this.ws.onopen = (e) => {
          prev?.call(this.ws as any, e);
          onOpenAction();
        };
      }
      return;
    }

    const wsUrl = this.getResolvedWsUrl();
    if (!wsUrl) {
      this.connected = false;
      this.connecting = false;
      this.lastError = 'No multiplayer server URL set. Paste your Render or Railway server URL below.';
      this.onEvent?.({ type: 'error', code: 'WS_ERROR', message: this.lastError });
      return;
    }
    try {
      this.ws = new WebSocket(wsUrl);
      this.ws.onopen = () => {
        this.connected = true;
        this.lastError = '';
        onOpenAction?.();
      };
      this.ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data)) as ServerNetMessage;
          this.handleServerMessage(msg);
        } catch {
          /* ignore malformed frame */
        }
      };
      this.ws.onerror = () => {
        this.connecting = false;
        this.lastError = this.isStaticHostLikely()
          ? 'GitHub Pages / static hosts cannot run the multiplayer server. Deploy this repo to Render or Railway (free) or paste your server URL below.'
          : 'Could not reach the multiplayer server. If on a free Render/Railway host, click "Wake / Test Server" below and retry in ~20s.';
        this.onEvent?.({ type: 'error', code: 'WS_ERROR', message: this.lastError });
      };
      this.ws.onclose = () => {
        this.connected = false;
        this.connecting = false;
        this.inRoom = false;
        this.roomId = '';
        this.leaderId = '';
        this.remotePlayers = {};
        this.motionTracks.clear();
        this.activeTrade = null;
        this.playerCount = 1;
        this.minPlayerLvl = 1;
        this.combinedRarity = 0;
        this.onEvent?.({ type: 'room:meta', playerCount: 1, minPlayerLvl: 1, combinedRarity: 0 });
      };
    } catch {
      this.connected = false;
      this.connecting = false;
      this.lastError = 'WebSocket connection unavailable.';
      this.onEvent?.({ type: 'error', code: 'WS_ERROR', message: this.lastError });
    }
  }

  public async fetchPublicRooms(): Promise<RoomSummary[]> {
    const httpBase = this.getResolvedHttpBase();
    if (httpBase) {
      try {
        const r = await fetch(`${httpBase}/api/mp/rooms`);
        if (r.ok) {
          const data = await r.json();
          if (Array.isArray(data?.rooms)) {
            this.publicRooms = data.rooms;
            return this.publicRooms;
          }
        }
      } catch {
        /* fallback to ws list if connected */
      }
    }
    if (this.connected) this.send({ type: 'room:list' });
    return this.publicRooms;
  }

  public createRoom(
    roomName: string,
    isPublic: boolean,
    zoneId: string,
    areaLvl: number,
    localPlayer: Omit<PlayerPresence, 'role' | 'updatedAt'>
  ): void {
    this.connecting = true;
    this.lastError = '';
    this.onEvent?.({ type: 'room:meta', playerCount: this.playerCount, minPlayerLvl: this.minPlayerLvl, combinedRarity: this.combinedRarity });
    this.ensureSocket(() => {
      this.send({
        type: 'room:create',
        eventId: `cr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        roomName,
        isPublic,
        zoneId,
        areaLvl,
        protocolVersion: COOP_PROTOCOL_VERSION,
        appVersion: APP_VERSION,
        player: localPlayer
      });
    });
  }

  public joinRoom(roomCode: string, localPlayer: Omit<PlayerPresence, 'role' | 'updatedAt'>): void {
    const clean = roomCode.trim().toUpperCase();
    this.connecting = true;
    this.lastError = '';
    this.onEvent?.({ type: 'room:meta', playerCount: this.playerCount, minPlayerLvl: this.minPlayerLvl, combinedRarity: this.combinedRarity });
    this.ensureSocket(() => {
      this.send({
        type: 'room:join',
        eventId: `jn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        roomId: clean,
        protocolVersion: COOP_PROTOCOL_VERSION,
        appVersion: APP_VERSION,
        player: localPlayer
      });
    });
  }

  public leaveRoom(): void {
    if (this.inRoom && this.connected) {
      this.send({ type: 'room:leave', eventId: `lv_${Date.now()}` });
    }
    this.connecting = false;
    this.inRoom = false;
    this.roomId = '';
    this.leaderId = '';
    this.snapshot = null;
    this.remotePlayers = {};
    this.motionTracks.clear();
    this.sharedDrops = {};
    this.activeTrade = null;
    this.playerCount = 1;
    this.minPlayerLvl = 1;
    this.combinedRarity = 0;
  }

  /** Deterministic single enemy simulation host per zone (leader if present in zone, else lowest playerId in zone) */
  public isZoneHost(zoneId: string): boolean {
    if (!this.inRoom || !this.localPlayerId) return true;
    const peersInZone = Object.values(this.remotePlayers).filter((p) => p.zoneId === zoneId);
    if (peersInZone.length === 0) return true;
    if (this.leaderId === this.localPlayerId) return true;
    if (peersInZone.some((p) => p.playerId === this.leaderId)) return false;
    const allIds = [this.localPlayerId, ...peersInZone.map((p) => p.playerId)].sort();
    return allIds[0] === this.localPlayerId;
  }

  public hasRemotePeerInZone(zoneId: string): boolean {
    if (!this.inRoom) return false;
    return Object.values(this.remotePlayers).some((p) => p.zoneId === zoneId);
  }

  public pushRemoteSample(
    playerId: string,
    zoneId: string,
    x: number,
    y: number,
    vx: number,
    vy: number,
    face: -1 | 1,
    aimAngle?: number,
    onGround?: boolean,
    roll?: number,
    swing?: number
  ): void {
    const now = performance.now();
    const resolvedAim = typeof aimAngle === 'number' && Number.isFinite(aimAngle) ? aimAngle : face > 0 ? 0 : Math.PI;
    const sample: MotionSample = {
      at: now,
      x,
      y,
      vx,
      vy,
      face,
      aimAngle: resolvedAim,
      onGround: onGround !== false,
      roll: roll || 0,
      swing: swing || 0
    };
    let tr = this.motionTracks.get(playerId);
    if (!tr || tr.zoneId !== zoneId) {
      tr = {
        zoneId,
        samples: [sample],
        renderX: x,
        renderY: y,
        renderAim: resolvedAim,
        walkT: 0,
        forcedSwing: 0,
        forcedAim: resolvedAim,
        initialized: true
      };
      this.motionTracks.set(playerId, tr);
      return;
    }
    tr.samples.push(sample);
    if (tr.samples.length > 14) tr.samples.shift();
  }

  public triggerRemoteSwing(playerId: string, ang: number): void {
    const tr = this.motionTracks.get(playerId);
    if (!tr) return;
    tr.forcedSwing = 0.2;
    if (Number.isFinite(ang)) tr.forcedAim = ang;
  }

  /**
   * Sample smoothly interpolated remote player position ~100ms in the past,
   * using velocity dead reckoning for brief gaps and gentle correction easing.
   */
  public sampleRemotePlayer(playerId: string, dt: number): InterpolatedRemoteState | null {
    const rp = this.remotePlayers[playerId];
    if (!rp) return null;
    const tr = this.motionTracks.get(playerId);
    if (!tr || !tr.samples.length) {
      return {
        x: rp.x,
        y: rp.y,
        vx: rp.vx || 0,
        vy: rp.vy || 0,
        face: rp.face,
        aimAngle: rp.aimAngle ?? (rp.face > 0 ? 0 : Math.PI),
        onGround: rp.onGround !== false,
        roll: rp.roll || 0,
        swing: rp.swing || 0,
        walkT: 0
      };
    }

    const now = performance.now();
    const renderTime = now - 100; // 100ms interpolation buffer
    const list = tr.samples;
    let targetX = list[list.length - 1].x;
    let targetY = list[list.length - 1].y;
    let vx = list[list.length - 1].vx;
    let vy = list[list.length - 1].vy;
    let face: -1 | 1 = list[list.length - 1].face;
    let aimAngle = list[list.length - 1].aimAngle;
    let onGround = list[list.length - 1].onGround;
    let roll = list[list.length - 1].roll;
    let swing = list[list.length - 1].swing;

    if (list.length >= 2 && renderTime <= list[list.length - 1].at) {
      // Find surrounding pair [a, b] where a.at <= renderTime <= b.at
      let idx = list.length - 2;
      while (idx > 0 && list[idx].at > renderTime) idx--;
      const a = list[idx];
      const b = list[idx + 1];
      const span = Math.max(1, b.at - a.at);
      const t = Math.max(0, Math.min(1, (renderTime - a.at) / span));
      targetX = a.x + (b.x - a.x) * t;
      targetY = a.y + (b.y - a.y) * t;
      vx = a.vx + (b.vx - a.vx) * t;
      vy = a.vy + (b.vy - a.vy) * t;
      face = t < 0.5 ? a.face : b.face;
      // Shortest-angle interpolation for aim
      let dAng = b.aimAngle - a.aimAngle;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      aimAngle = a.aimAngle + dAng * t;
      onGround = t < 0.5 ? a.onGround : b.onGround;
      roll = Math.max(a.roll, b.roll);
      swing = Math.max(a.swing, b.swing);
    } else {
      // Short network gap: dead-reckon using velocity (clamped to 240ms max extrapolation)
      const last = list[list.length - 1];
      const gapSec = Math.max(0, Math.min(0.24, (renderTime - last.at) / 1000));
      targetX = last.x + last.vx * gapSec;
      targetY = last.y + last.vy * gapSec;
      vx = last.vx;
      vy = last.vy;
    }

    // Ease smoothly toward target instead of snapping (snap only on huge teleports > 220px)
    const dist = Math.hypot(targetX - tr.renderX, targetY - tr.renderY);
    if (!tr.initialized || dist > 220) {
      tr.renderX = targetX;
      tr.renderY = targetY;
      tr.renderAim = aimAngle;
      tr.initialized = true;
    } else {
      const smooth = 1 - Math.exp(-Math.max(0.001, dt) * 20);
      tr.renderX += (targetX - tr.renderX) * smooth;
      tr.renderY += (targetY - tr.renderY) * smooth;
      let dA = aimAngle - tr.renderAim;
      while (dA > Math.PI) dA -= Math.PI * 2;
      while (dA < -Math.PI) dA += Math.PI * 2;
      tr.renderAim += dA * smooth;
    }

    if (tr.forcedSwing > 0) {
      tr.forcedSwing = Math.max(0, tr.forcedSwing - dt);
      swing = Math.max(swing, tr.forcedSwing);
      aimAngle = tr.forcedAim;
      tr.renderAim = tr.forcedAim;
      face = Math.cos(tr.forcedAim) >= 0 ? 1 : -1;
    }

    const moveSpd = Math.hypot(vx, vy);
    if (moveSpd > 8) {
      tr.walkT += Math.max(0, dt) * Math.min(14, 4 + moveSpd * 0.055);
    }

    return {
      x: tr.renderX,
      y: tr.renderY,
      vx,
      vy,
      face,
      aimAngle: tr.renderAim,
      onGround,
      roll,
      swing,
      walkT: tr.walkT
    };
  }

  public emitMovement(
    payload: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      face: -1 | 1;
      aimAngle?: number;
      onGround?: boolean;
      roll?: number;
      swing?: number;
      hp: number;
      maxHp: number;
      es: number;
      maxEs: number;
      spectral: boolean;
      downed?: boolean;
      minions?: NetMinionState[];
      zoneId: string;
      lvl: number;
      prestige: number;
      rarityLuck: number;
    },
    force = false
  ): void {
    this.localZoneId = payload.zoneId;
    if (!this.connected || !this.inRoom) return;
    const now = performance.now();
    if (!force && now - this.lastMoveEmitAt < 50) return; // Steady ~20Hz
    this.lastMoveEmitAt = now;
    this.send({
      type: 'player:move',
      seq: ++this.seq,
      x: Math.round(payload.x * 10) / 10,
      y: Math.round(payload.y * 10) / 10,
      vx: Math.round(payload.vx),
      vy: Math.round(payload.vy),
      face: payload.face,
      aimAngle: payload.aimAngle !== undefined ? Math.round(payload.aimAngle * 1000) / 1000 : undefined,
      onGround: payload.onGround,
      roll: payload.roll ? Math.round(payload.roll * 100) / 100 : 0,
      swing: payload.swing ? Math.round(payload.swing * 100) / 100 : 0,
      hp: Math.round(payload.hp),
      maxHp: Math.round(payload.maxHp),
      es: Math.round(payload.es),
      maxEs: Math.round(payload.maxEs),
      spectral: payload.spectral,
      downed: Boolean(payload.downed),
      minions: payload.minions,
      zoneId: payload.zoneId,
      lvl: payload.lvl,
      prestige: payload.prestige,
      rarityLuck: Math.round(payload.rarityLuck)
    });
  }

  public emitCombatAction(action: CombatActionPayload): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'combat:action',
      eventId: `ca_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      action
    });
  }

  public emitCombatHit(zoneId: string, enemyId: string, dmg: number, crit: boolean, color?: string, status?: string): void {
    if (!this.connected || !this.inRoom || !enemyId || dmg <= 0) return;
    this.send({
      type: 'combat:hit',
      eventId: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      zoneId,
      enemyId,
      dmg: Math.round(dmg),
      crit,
      color,
      status
    });
  }

  public emitEnemiesSync(
    zoneId: string,
    kills: number,
    need: number,
    door: boolean,
    roomCleared: boolean,
    enemies: NetEnemyState[],
    force = false
  ): void {
    if (!this.connected || !this.inRoom) return;
    const now = performance.now();
    if (!force && now - this.lastEnemySyncAt < 72) return; // ~14Hz authoritative enemy snapshots
    this.lastEnemySyncAt = now;
    this.send({
      type: 'enemies:sync',
      zoneId,
      kills,
      need,
      door,
      roomCleared,
      enemies
    });
  }

  public requestEnemiesSync(zoneId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'enemies:request', zoneId });
  }

  public emitEnemyAttack(attack: EnemyAttackPayload): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'enemy:attack',
      eventId: `ea_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      attack
    });
  }

  public emitEnemyKilled(kill: EnemyKilledPayload): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'enemy:killed',
      eventId: `ek_${kill.enemyId}_${Date.now()}`,
      kill
    });
  }

  public emitRevive(targetPlayerId: string): void {
    if (!this.connected || !this.inRoom || !targetPlayerId) return;
    this.send({
      type: 'coop:revive',
      eventId: `rev_${targetPlayerId}_${Date.now()}`,
      targetPlayerId
    });
  }

  public emitPartyWipe(zoneId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'coop:party_wipe',
      eventId: `wipe_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      zoneId
    });
  }

  public emitProgressSync(progress: CoopProgressPayload): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'coop:progress',
      eventId: `prog_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      progress
    });
  }

  public emitGroundDrop(dropId: string, x: number, y: number, zoneId: string, item: any): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'drop:spawn',
      eventId: `dr_${dropId}`,
      dropId,
      x: Math.round(x),
      y: Math.round(y),
      zoneId,
      item
    });
  }

  public claimGroundDrop(dropId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'drop:claim', eventId: `dc_${dropId}_${Date.now()}`, dropId });
  }

  public sendChat(text: string): void {
    if (!this.connected || !this.inRoom) return;
    const clean = text.trim().slice(0, 160);
    if (!clean) return;
    this.send({ type: 'chat:send', eventId: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, text: clean });
  }

  public requestTrade(targetPlayerId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:request', eventId: `trq_${Date.now()}`, targetPlayerId });
  }

  public respondTrade(tradeId: string, accept: boolean): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:respond', eventId: `trs_${Date.now()}`, tradeId, accept });
  }

  public updateTradeOffer(tradeId: string, offer: TradeOfferPayload): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:update', eventId: `tru_${Date.now()}`, tradeId, offer });
  }

  public lockTrade(tradeId: string, locked: boolean): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:lock', eventId: `trl_${Date.now()}`, tradeId, locked });
  }

  public confirmTrade(tradeId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:confirm', eventId: `trc_${Date.now()}`, tradeId });
  }

  public cancelTrade(tradeId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:cancel', eventId: `trx_${Date.now()}`, tradeId });
  }

  public send(msg: ClientNetMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  public disconnect(): void {
    this.leaveRoom();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
  }

  private handleServerMessage(msg: ServerNetMessage): void {
    if ('eventId' in msg && msg.eventId) {
      if (this.seenEvents.has(msg.eventId)) return;
      this.seenEvents.add(msg.eventId);
      if (this.seenEvents.size > 400) {
        const first = this.seenEvents.values().next().value;
        if (first) this.seenEvents.delete(first);
      }
    }

    if (msg.type === 'room:list_res') {
      this.publicRooms = msg.rooms || [];
    } else if (msg.type === 'room:init') {
      this.connecting = false;
      this.lastError = '';
      if (msg.protocolVersion) {
        this.serverProtocolVersion = msg.protocolVersion;
        const compat = checkSemVerCompat(COOP_PROTOCOL_VERSION, msg.protocolVersion, 'Co-op protocol');
        this.protocolNotice = compat.status === 'exact' ? '' : compat.message;
      }
      if (msg.appVersion) this.serverAppVersion = msg.appVersion;
      this.snapshot = msg.snapshot;
      this.inRoom = true;
      this.roomId = msg.snapshot.roomId;
      this.leaderId = msg.snapshot.leaderId || '';
      this.playerCount = Math.max(1, msg.snapshot.playerCount || Object.keys(msg.snapshot.players).length);
      this.minPlayerLvl = msg.snapshot.minPlayerLvl || 1;
      this.combinedRarity = msg.snapshot.combinedRarity || 0;
      this.sharedDrops = { ...(msg.snapshot.groundDrops || {}) };
      const allP = Object.values(msg.snapshot.players);
      if (msg.localPlayerId) {
        this.localPlayerId = msg.localPlayerId;
      } else {
        const latest = allP.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
        if (latest) this.localPlayerId = latest.playerId;
      }
      this.remotePlayers = {};
      this.motionTracks.clear();
      allP.forEach((p) => {
        if (p.playerId !== this.localPlayerId) {
          this.remotePlayers[p.playerId] = p;
          this.pushRemoteSample(p.playerId, p.zoneId, p.x, p.y, p.vx || 0, p.vy || 0, p.face, p.aimAngle, p.onGround, p.roll, p.swing);
        }
      });
    } else if (msg.type === 'room:meta') {
      this.playerCount = Math.max(1, msg.playerCount);
      this.minPlayerLvl = msg.minPlayerLvl || 1;
      this.combinedRarity = msg.combinedRarity || 0;
      if (msg.leaderId) this.leaderId = msg.leaderId;
    } else if (msg.type === 'user:joined') {
      this.playerCount = Math.max(1, msg.playerCount);
      this.minPlayerLvl = msg.minPlayerLvl || 1;
      this.combinedRarity = msg.combinedRarity || 0;
      if (msg.leaderId) this.leaderId = msg.leaderId;
      if (msg.player.playerId !== this.localPlayerId) {
        this.remotePlayers[msg.player.playerId] = msg.player;
        this.pushRemoteSample(
          msg.player.playerId,
          msg.player.zoneId,
          msg.player.x,
          msg.player.y,
          msg.player.vx || 0,
          msg.player.vy || 0,
          msg.player.face,
          msg.player.aimAngle,
          msg.player.onGround,
          msg.player.roll,
          msg.player.swing
        );
      }
    } else if (msg.type === 'user:left') {
      this.playerCount = Math.max(1, msg.playerCount);
      this.minPlayerLvl = msg.minPlayerLvl || 1;
      this.combinedRarity = msg.combinedRarity || 0;
      if (msg.leaderId) this.leaderId = msg.leaderId;
      delete this.remotePlayers[msg.playerId];
      this.motionTracks.delete(msg.playerId);
    } else if (msg.type === 'player:delta') {
      const rp = this.remotePlayers[msg.playerId];
      if (rp) {
        rp.x = msg.x;
        rp.y = msg.y;
        rp.vx = msg.vx;
        rp.vy = msg.vy;
        rp.face = msg.face;
        rp.aimAngle = msg.aimAngle;
        rp.onGround = msg.onGround;
        rp.roll = msg.roll;
        rp.swing = msg.swing;
        rp.hp = msg.hp;
        rp.maxHp = msg.maxHp;
        rp.es = msg.es;
        rp.maxEs = msg.maxEs;
        rp.spectral = msg.spectral;
        rp.downed = Boolean(msg.downed);
        if (Array.isArray(msg.minions)) rp.minions = msg.minions;
        rp.zoneId = msg.zoneId;
        rp.lvl = msg.lvl;
        rp.prestige = msg.prestige;
        rp.rarityLuck = msg.rarityLuck;
        rp.updatedAt = Date.now();
        this.pushRemoteSample(
          msg.playerId,
          msg.zoneId,
          msg.x,
          msg.y,
          msg.vx,
          msg.vy,
          msg.face,
          msg.aimAngle,
          msg.onGround,
          msg.roll,
          msg.swing
        );
      }
    } else if (msg.type === 'coop:revived') {
      const rp = this.remotePlayers[msg.targetPlayerId];
      if (rp) rp.downed = false;
    } else if (msg.type === 'combat:action_broadcast') {
      this.triggerRemoteSwing(msg.playerId, msg.action.ang);
    } else if (msg.type === 'drop:spawned') {
      this.sharedDrops[msg.drop.dropId] = msg.drop;
    } else if (msg.type === 'drop:claimed') {
      delete this.sharedDrops[msg.dropId];
    } else if (msg.type === 'chat:broadcast') {
      this.chatLog.push({ name: msg.name, text: msg.text, at: msg.at });
      if (this.chatLog.length > 40) this.chatLog.shift();
    } else if (msg.type === 'trade:incoming' || msg.type === 'trade:state') {
      this.activeTrade = msg.trade;
    } else if (msg.type === 'trade:complete' || msg.type === 'trade:cancelled') {
      this.activeTrade = null;
    } else if (msg.type === 'error') {
      this.connecting = false;
      this.lastError = msg.message;
    }

    this.onEvent?.(msg);
  }
}
