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
  type NetEnemyDelta,
  type NetEnemyState,
  type NetMinionDelta,
  type NetMinionState,
  type PlayerPresence,
  type RoomStateSnapshot,
  type RoomSummary,
  type ServerNetMessage,
  type SharedAstrolabePortal,
  type SharedGroundDrop,
  type TradeOfferPayload,
  type TradeSessionState
} from './protocol';
import { checkSemVerCompat } from '../version';
import { sanitizeAstrolabeChart, type AstrolabeChartState } from '../astrolabeChart';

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
  lastSeq: number;
  lastArrivalAt: number;
  jitterMs: number;
}

interface RemoteMinionRenderState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  updatedAt: number;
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
    const isLocalHost = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(u.hostname);
    // Prevent plaintext http/ws downgrade when app is running over HTTPS
    if (
      typeof window !== 'undefined' &&
      window.location?.protocol === 'https:' &&
      u.protocol === 'http:' &&
      !isLocalHost
    ) {
      return '';
    }
    return u.origin;
  } catch {
    return '';
  }
}

interface LastSentPlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: -1 | 1;
  aimAngle: number;
  onGround: boolean;
  roll: number;
  swing: number;
  hp: number;
  maxHp: number;
  es: number;
  maxEs: number;
  spectral: boolean;
  downed: boolean;
  activeAurasKey: string;
  auraEffPct: number;
  zoneId: string;
  lvl: number;
  prestige: number;
  rarityLuck: number;
}

const PLAYER_SYNC_INTERVAL_MS = 200; // 5 Hz steady sync (0 Hz when idle!)
const PLAYER_URGENT_INTERVAL_MS = 65; // Immediate edge flush on transitions (stop/start, roll, swing, zone, damage)
const ENEMY_SYNC_INTERVAL_MS = 200; // 5 Hz delta enemy sync (0 Hz when unchanged!)
const ENEMY_URGENT_INTERVAL_MS = 100; // Batched delta flush on hit (max 10 Hz burst)

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private seenEvents = new Set<string>();
  private seq = 0;
  private eventSeq = 0;
  private enemySyncSeq = 0;
  private lastMoveEmitAt = 0;
  private lastEnemySyncAt = 0;
  private customServerBase = '';
  private motionTracks = new Map<string, RemoteMotionTrack>();
  private remoteMinionRender = new Map<string, RemoteMinionRenderState>();

  // Delta-diffing caches so unchanged fields & static metadata are never re-sent
  private lastSentPlayer: LastSentPlayerState | null = null;
  private lastSentMinions = new Map<string, NetMinionState>();
  private lastEnemyZone = '';
  private lastEnemyMeta: { kills: number; need: number; door: boolean; roomCleared: boolean } | null = null;
  private lastSentEnemies = new Map<string, NetEnemyState>();
  private lastSentProgressKey = '';

  // Packet-loss, sequence-gap, full-before-delta, and reconnection state
  private receivedFullEnemyZone = '';
  private lastEnemyRecvSeq = 0;
  private lastEnemyResyncReqAt = 0;
  private pendingUrgentEnemyFlush = false;
  private lastRoomId = '';
  private manualDisconnect = false;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  public connected = false;
  public connecting = false;
  public reconnecting = false;
  public inRoom = false;
  public roomId = '';
  public localPlayerId = '';
  public leaderId = '';
  public localZoneId = 'hub';
  public snapshot: RoomStateSnapshot | null = null;
  public remotePlayers: Record<string, PlayerPresence> = {};
  public sharedDrops: Record<string, SharedGroundDrop> = {};
  public hubPortals: Record<string, SharedAstrolabePortal> = {};
  public hostAstrolabeChart: AstrolabeChartState | null = null;
  public hostAstrolabeChartHostId = '';
  public hostAstrolabeChartHostName = '';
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

  // 100ms client-side combat:hit coalescing (merges rapid multi-hit skills per enemy)
  private pendingHits = new Map<string, { zoneId: string; enemyId: string; dmg: number; crit: boolean; status?: string }>();
  private hitFlushTimer: ReturnType<typeof setTimeout> | null = null;

  public onEvent?: (msg: ServerNetMessage) => void;
  public onBuildLocalPlayer?: () => Omit<PlayerPresence, 'role' | 'updatedAt'> | null;

  private nextEventId(prefix: string): string {
    this.eventSeq = (this.eventSeq + 1) % 1000000000;
    const pid = this.localPlayerId ? this.localPlayerId.slice(0, 4) : 'c';
    return `${prefix}:${pid}:${this.eventSeq.toString(36)}`;
  }

  public flushPendingHits(): void {
    if (this.hitFlushTimer !== null) {
      clearTimeout(this.hitFlushTimer);
      this.hitFlushTimer = null;
    }
    if (this.pendingHits.size === 0) return;
    const entries = Array.from(this.pendingHits.values());
    this.pendingHits.clear();
    if (!this.connected || !this.inRoom) return;
    if (entries.length === 1) {
      const h = entries[0];
      this.send({
        type: 'combat:hit',
        eventId: this.nextEventId('ch'),
        zoneId: h.zoneId,
        enemyId: h.enemyId,
        dmg: Math.max(1, Math.round(h.dmg)),
        crit: h.crit,
        status: h.status
      });
    } else {
      const msgs: ClientNetMessage[] = entries.map((h) => ({
        type: 'combat:hit',
        eventId: this.nextEventId('ch'),
        zoneId: h.zoneId,
        enemyId: h.enemyId,
        dmg: Math.max(1, Math.round(h.dmg)),
        crit: h.crit,
        status: h.status
      }));
      this.send({ type: 'batch', msgs });
    }
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.reconnecting = false;
  }

  private scheduleReconnect(): void {
    if (this.manualDisconnect || !this.lastRoomId || !this.onBuildLocalPlayer) return;
    if (this.reconnectAttempts >= 5) {
      this.reconnecting = false;
      this.lastError = 'Connection lost. Rejoin the room from the Co-op menu.';
      this.onEvent?.({ type: 'error', code: 'RECONNECT_FAILED', message: this.lastError });
      return;
    }
    const delays = [1000, 2000, 4000, 6000, 8000];
    const waitMs = delays[Math.min(this.reconnectAttempts, delays.length - 1)];
    this.reconnectAttempts++;
    this.reconnecting = true;
    const targetRoom = this.lastRoomId;
    this.clearReconnectTimer();
    this.reconnecting = true;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.manualDisconnect || this.inRoom || this.lastRoomId !== targetRoom) {
        this.reconnecting = false;
        return;
      }
      const lp = this.onBuildLocalPlayer?.();
      if (!lp) {
        this.reconnecting = false;
        return;
      }
      this.joinRoom(targetRoom, lp);
    }, waitMs);
  }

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
      const r = await fetch(`${httpBase}/api/health`, {
        signal: ctrl.signal,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store'
      });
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
        const wasInRoom = this.inRoom || this.reconnecting;
        this.ws = null;
        this.connected = false;
        this.connecting = false;
        this.inRoom = false;
        this.roomId = '';
        this.leaderId = '';
        this.remotePlayers = {};
        this.hubPortals = {};
        this.motionTracks.clear();
        this.resetDeltaCaches();
        this.activeTrade = null;
        this.playerCount = 1;
        this.minPlayerLvl = 1;
        this.combinedRarity = 0;
        this.onEvent?.({ type: 'room:meta', playerCount: 1, minPlayerLvl: 1, combinedRarity: 0 });
        if (wasInRoom && !this.manualDisconnect && this.lastRoomId) {
          this.scheduleReconnect();
        }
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
        const r = await fetch(`${httpBase}/api/mp/rooms`, {
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          cache: 'no-store'
        });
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
    localPlayer: Omit<PlayerPresence, 'role' | 'updatedAt'>,
    zoneSeeds?: Record<string, number>,
    astrolabeChart?: AstrolabeChartState | null
  ): void {
    this.manualDisconnect = false;
    this.clearReconnectTimer();
    this.reconnectAttempts = 0;
    this.connecting = true;
    this.lastError = '';
    this.onEvent?.({ type: 'room:meta', playerCount: this.playerCount, minPlayerLvl: this.minPlayerLvl, combinedRarity: this.combinedRarity });
    this.ensureSocket(() => {
      this.send({
        type: 'room:create',
        eventId: this.nextEventId('cr'),
        roomName,
        isPublic,
        zoneId,
        areaLvl,
        zoneSeeds,
        astrolabeChart: sanitizeAstrolabeChart(astrolabeChart),
        protocolVersion: COOP_PROTOCOL_VERSION,
        appVersion: APP_VERSION,
        player: localPlayer
      });
    });
  }

  public emitZoneSeed(zoneId: string, seed: number): void {
    if (!zoneId || !Number.isFinite(seed)) return;
    const cleanSeed = Math.max(1, Math.floor(seed));
    if (this.snapshot) {
      this.snapshot.zoneSeeds = this.snapshot.zoneSeeds || {};
      this.snapshot.zoneSeeds[zoneId] = cleanSeed;
    }
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    this.send({ type: 'zone:seed_set', zoneId, seed: cleanSeed });
  }

  public joinRoom(roomCode: string, localPlayer: Omit<PlayerPresence, 'role' | 'updatedAt'>): void {
    const clean = roomCode.trim().toUpperCase();
    this.manualDisconnect = false;
    this.lastRoomId = clean;
    this.connecting = true;
    this.lastError = '';
    this.onEvent?.({ type: 'room:meta', playerCount: this.playerCount, minPlayerLvl: this.minPlayerLvl, combinedRarity: this.combinedRarity });
    this.ensureSocket(() => {
      this.send({
        type: 'room:join',
        eventId: this.nextEventId('jn'),
        roomId: clean,
        protocolVersion: COOP_PROTOCOL_VERSION,
        appVersion: APP_VERSION,
        player: localPlayer
      });
    });
  }

  private resetDeltaCaches(): void {
    this.lastSentPlayer = null;
    this.lastSentMinions.clear();
    this.lastEnemyZone = '';
    this.lastEnemyMeta = null;
    this.lastSentEnemies.clear();
    this.lastSentProgressKey = '';
    this.remoteMinionRender.clear();
    this.receivedFullEnemyZone = '';
    this.lastEnemyRecvSeq = 0;
    this.enemySyncSeq = 0;
    this.pendingUrgentEnemyFlush = false;
    this.pendingHits.clear();
    if (this.hitFlushTimer !== null) {
      clearTimeout(this.hitFlushTimer);
      this.hitFlushTimer = null;
    }
  }

  public resetEnemyZoneSync(): void {
    this.flushPendingHits();
    this.receivedFullEnemyZone = '';
    this.lastEnemyRecvSeq = 0;
    this.lastEnemyZone = '';
    this.lastEnemyMeta = null;
    this.lastSentEnemies.clear();
    this.remoteMinionRender.clear();
    this.pendingUrgentEnemyFlush = false;
  }

  public hasPendingUrgentEnemySync(): boolean {
    return this.pendingUrgentEnemyFlush;
  }

  public leaveRoom(): void {
    this.manualDisconnect = true;
    this.lastRoomId = '';
    this.reconnectAttempts = 0;
    this.clearReconnectTimer();
    if (this.inRoom && this.connected) {
      this.send({ type: 'room:leave', eventId: this.nextEventId('lv') });
    }
    this.connecting = false;
    this.inRoom = false;
    this.roomId = '';
    this.leaderId = '';
    this.snapshot = null;
    this.remotePlayers = {};
    this.motionTracks.clear();
    this.resetDeltaCaches();
    this.sharedDrops = {};
    this.hubPortals = {};
    this.hostAstrolabeChart = null;
    this.hostAstrolabeChartHostId = '';
    this.hostAstrolabeChartHostName = '';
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
    swing?: number,
    seq?: number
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
        initialized: true,
        lastSeq: typeof seq === 'number' ? seq : 0,
        lastArrivalAt: now,
        jitterMs: 18
      };
      this.motionTracks.set(playerId, tr);
      return;
    }
    if (typeof seq === 'number') {
      if (tr.lastSeq > 0 && seq <= tr.lastSeq) return; // Discard stale out-of-order sample
      tr.lastSeq = seq;
    }
    const interArrival = now - tr.lastArrivalAt;
    tr.lastArrivalAt = now;
    // Update jitter EMA only during continuous motion packets (exclude intentional idle silences)
    if (interArrival > 30 && interArrival < 700) {
      const dev = Math.abs(interArrival - PLAYER_SYNC_INTERVAL_MS);
      tr.jitterMs = tr.jitterMs * 0.85 + Math.min(180, dev) * 0.15;
    }
    tr.samples.push(sample);
    if (tr.samples.length > 18) tr.samples.shift();
  }

  public triggerRemoteSwing(playerId: string, ang: number): void {
    const tr = this.motionTracks.get(playerId);
    if (!tr) return;
    tr.forcedSwing = 0.2;
    if (Number.isFinite(ang)) tr.forcedAim = ang;
  }

  /**
   * Sample smoothly interpolated remote player position with an adaptive jitter buffer (185–320ms),
   * smooth exponential velocity decay on packet loss/delays (no snapping on dropped packets!),
   * and zero-drift settling when an idle peer stops emitting packets.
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
    const adaptiveDelay = Math.max(185, Math.min(320, 185 + tr.jitterMs * 1.3));
    const renderTime = now - adaptiveDelay;
    const list = tr.samples;
    const latest = list[list.length - 1];
    let targetX = latest.x;
    let targetY = latest.y;
    let vx = latest.vx;
    let vy = latest.vy;
    let face: -1 | 1 = latest.face;
    let aimAngle = latest.aimAngle;
    let onGround = latest.onGround;
    let roll = latest.roll;
    let swing = latest.swing;

    if (list.length >= 2 && renderTime <= latest.at) {
      // Find surrounding pair [a, b] where a.at <= renderTime <= b.at
      let idx = list.length - 2;
      while (idx > 0 && list[idx].at > renderTime) idx--;
      const a = list[idx];
      const b = list[idx + 1];
      const span = Math.max(1, b.at - a.at);
      // Smoothly blend across long idle or dropped-packet gaps without snapping
      const t = span > 550
        ? Math.max(0, Math.min(1, (now - b.at) / 180))
        : Math.max(0, Math.min(1, (renderTime - a.at) / span));
      // Smoothstep eases abrupt acceleration changes caused by a dropped intermediate packet
      const s = span > 280 ? t * t * (3 - 2 * t) : t;
      targetX = a.x + (b.x - a.x) * s;
      targetY = a.y + (b.y - a.y) * s;
      vx = a.vx + (b.vx - a.vx) * t;
      vy = a.vy + (b.vy - a.vy) * t;
      face = t < 0.5 ? a.face : b.face;
      let dAng = b.aimAngle - a.aimAngle;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      aimAngle = a.aimAngle + dAng * t;
      onGround = t < 0.5 ? a.onGround : b.onGround;
      roll = Math.max(a.roll, b.roll);
      swing = Math.max(a.swing, b.swing);
    } else {
      // Packet delayed or lost past latest sample: smoothly extrapolate with exponential velocity decay
      const rawGap = Math.max(0, (renderTime - latest.at) / 1000);
      const decayRate = 2.8;
      const clampedGap = Math.min(0.42, rawGap);
      // Integral of v * exp(-k*t) dt = v * (1 - exp(-k*t)) / k -> smooth asymptotic stop, never overshoots or snaps
      const effT = (1 - Math.exp(-decayRate * clampedGap)) / decayRate;
      const curFactor = Math.exp(-decayRate * clampedGap);
      targetX = latest.x + latest.vx * effT;
      targetY = latest.y + latest.vy * effT;
      vx = rawGap > 0.48 ? 0 : latest.vx * curFactor;
      vy = rawGap > 0.48 ? 0 : latest.vy * curFactor;
      if (rawGap > 0.3) {
        roll = 0;
        swing = 0;
      }
    }

    // Ease smoothly toward target; only hard-snap on true room-wide teleports (> 520px)
    const dist = Math.hypot(targetX - tr.renderX, targetY - tr.renderY);
    if (!tr.initialized || dist > 520) {
      tr.renderX = targetX;
      tr.renderY = targetY;
      tr.renderAim = aimAngle;
      tr.initialized = true;
    } else {
      // Slightly gentler catch-up curve for larger packet-loss corrections so movement glides instead of popping
      const rate = dist > 110 ? 11 : 16;
      const smooth = 1 - Math.exp(-Math.max(0.001, dt) * rate);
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

  /** Smooth 60 FPS velocity-assisted interpolation for remote party summons across packet loss/jitter */
  public sampleRemoteMinion(playerId: string, minion: NetMinionState, dt: number): { x: number; y: number } {
    const key = `${playerId}:${minion.id}`;
    const now = performance.now();
    const prev = this.remoteMinionRender.get(key);
    if (!prev || Math.hypot(minion.x - prev.x, minion.y - prev.y) > 460) {
      const next: RemoteMinionRenderState = {
        x: minion.x,
        y: minion.y,
        targetX: minion.x,
        targetY: minion.y,
        vx: 0,
        vy: 0,
        updatedAt: now
      };
      this.remoteMinionRender.set(key, next);
      return { x: next.x, y: next.y };
    }
    if (minion.x !== prev.targetX || minion.y !== prev.targetY) {
      const spanSec = Math.max(0.08, Math.min(0.6, (now - prev.updatedAt) / 1000));
      prev.vx = Math.max(-420, Math.min(420, (minion.x - prev.targetX) / spanSec));
      prev.vy = Math.max(-420, Math.min(420, (minion.y - prev.targetY) / spanSec));
      prev.targetX = minion.x;
      prev.targetY = minion.y;
      prev.updatedAt = now;
    }
    const ageSec = Math.min(0.32, Math.max(0, (now - prev.updatedAt) / 1000));
    const effT = (1 - Math.exp(-3.2 * ageSec)) / 3.2;
    const predX = prev.targetX + prev.vx * effT;
    const predY = prev.targetY + prev.vy * effT;
    const alpha = 1 - Math.exp(-Math.max(0.001, dt) * 12);
    prev.x += (predX - prev.x) * alpha;
    prev.y += (predY - prev.y) * alpha;
    return { x: prev.x, y: prev.y };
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
      activeAuras?: string[];
      auraEffPct?: number;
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

    const prev = this.lastSentPlayer;
    const sortedAuras = Array.isArray(payload.activeAuras)
      ? Array.from(new Set(payload.activeAuras.filter(Boolean))).sort()
      : [];
    const activeAurasKey = sortedAuras.join(',');
    const auraEffPct = Math.round(payload.auraEffPct || 0);
    const q: LastSentPlayerState = {
      x: Math.round(payload.x),
      y: Math.round(payload.y),
      vx: Math.round(payload.vx),
      vy: Math.round(payload.vy),
      face: payload.face,
      aimAngle:
        payload.aimAngle !== undefined
          ? Math.round(payload.aimAngle * 100) / 100
          : payload.face > 0
            ? 0
            : 3.14,
      onGround: payload.onGround !== false,
      roll: payload.roll ? Math.round(payload.roll * 100) / 100 : 0,
      swing: payload.swing ? Math.round(payload.swing * 100) / 100 : 0,
      hp: Math.round(payload.hp),
      maxHp: Math.round(payload.maxHp),
      es: Math.round(payload.es),
      maxEs: Math.round(payload.maxEs),
      spectral: Boolean(payload.spectral),
      downed: Boolean(payload.downed),
      activeAurasKey,
      auraEffPct,
      zoneId: payload.zoneId,
      lvl: payload.lvl,
      prestige: payload.prestige,
      rarityLuck: Math.round(payload.rarityLuck)
    };

    const metaChanged =
      !prev ||
      q.zoneId !== prev.zoneId ||
      q.lvl !== prev.lvl ||
      q.prestige !== prev.prestige ||
      q.rarityLuck !== prev.rarityLuck ||
      q.downed !== prev.downed ||
      q.spectral !== prev.spectral ||
      q.activeAurasKey !== prev.activeAurasKey ||
      q.auraEffPct !== prev.auraEffPct;

    // Solo in room: only send when zone/level/rarity/downed/spectral/aura metadata changes (0 bytes idle!)
    if (!force && this.playerCount <= 1 && !metaChanged) return;

    const hasSameZonePeer = this.hasRemotePeerInZone(q.zoneId);
    const crossZoneVitalChanged = !prev || q.hp !== prev.hp || q.maxHp !== prev.maxHp;

    // Peers exist, but none in our current zone: skip x/y/vx/vy/aim/minion ticks unless meta/vitals changed!
    if (!force && this.playerCount > 1 && !hasSameZonePeer && !metaChanged && !crossZoneVitalChanged) {
      return;
    }

    const now = performance.now();
    const urgentTransition =
      !prev ||
      q.zoneId !== prev.zoneId ||
      q.downed !== prev.downed ||
      q.spectral !== prev.spectral ||
      q.activeAurasKey !== prev.activeAurasKey ||
      (q.roll > 0 && prev.roll === 0) ||
      (q.swing > 0 && prev.swing === 0) ||
      (q.vx === 0) !== (prev.vx === 0) ||
      (q.vy === 0) !== (prev.vy === 0) ||
      q.hp < prev.hp;

    const minInterval = force ? 0 : urgentTransition ? PLAYER_URGENT_INTERVAL_MS : PLAYER_SYNC_INTERVAL_MS;
    if (now - this.lastMoveEmitAt < minInterval) return;

    const msg: Extract<ClientNetMessage, { type: 'player:move' }> = {
      type: 'player:move',
      seq: ++this.seq
    };
    let changed = false;

    const fullSend = force || !prev || q.zoneId !== prev.zoneId;
    if (fullSend) {
      msg.x = q.x;
      msg.y = q.y;
      msg.vx = q.vx;
      msg.vy = q.vy;
      msg.face = q.face;
      msg.aimAngle = q.aimAngle;
      msg.onGround = q.onGround;
      msg.roll = q.roll;
      msg.swing = q.swing;
      msg.hp = q.hp;
      msg.maxHp = q.maxHp;
      msg.es = q.es;
      msg.maxEs = q.maxEs;
      msg.spectral = q.spectral;
      msg.downed = q.downed;
      msg.activeAuras = sortedAuras;
      msg.auraEffPct = q.auraEffPct;
      msg.zoneId = q.zoneId;
      msg.lvl = q.lvl;
      msg.prestige = q.prestige;
      msg.rarityLuck = q.rarityLuck;
      const curMinions = Array.isArray(payload.minions) ? payload.minions.slice(0, 12) : [];
      if (curMinions.length > 0 || this.lastSentMinions.size > 0) {
        msg.minions = curMinions;
      }
      this.lastSentMinions.clear();
      curMinions.forEach((m) => this.lastSentMinions.set(m.id, { ...m }));
      changed = true;
    } else {
      // Sparse delta: include ONLY fields that changed beyond quantization deadbands!
      if (hasSameZonePeer) {
        if (Math.abs(q.x - prev.x) >= 1) {
          msg.x = q.x;
          changed = true;
        }
        if (Math.abs(q.y - prev.y) >= 1) {
          msg.y = q.y;
          changed = true;
        }
        if (Math.abs(q.vx - prev.vx) >= 4 || (q.vx === 0) !== (prev.vx === 0)) {
          msg.vx = q.vx;
          changed = true;
        }
        if (Math.abs(q.vy - prev.vy) >= 4 || (q.vy === 0) !== (prev.vy === 0)) {
          msg.vy = q.vy;
          changed = true;
        }
        if (q.face !== prev.face) {
          msg.face = q.face;
          changed = true;
        }
        if (Math.abs(q.aimAngle - prev.aimAngle) >= 0.06) {
          msg.aimAngle = q.aimAngle;
          changed = true;
        }
        if (q.onGround !== prev.onGround) {
          msg.onGround = q.onGround;
          changed = true;
        }
        if (q.roll !== prev.roll) {
          msg.roll = q.roll;
          changed = true;
        }
        if (q.swing !== prev.swing) {
          msg.swing = q.swing;
          changed = true;
        }
        if (q.es !== prev.es) {
          msg.es = q.es;
          changed = true;
        }
        if (q.maxEs !== prev.maxEs) {
          msg.maxEs = q.maxEs;
          changed = true;
        }

        // Sparse minion diffing: static archId/maxHp/seed sent only once on spawn!
        const curMinions = Array.isArray(payload.minions) ? payload.minions.slice(0, 12) : [];
        const curIds = new Set<string>();
        const spawnedM: NetMinionState[] = [];
        const deltaM: NetMinionDelta[] = [];
        const removedM: string[] = [];

        for (const m of curMinions) {
          curIds.add(m.id);
          const pm = this.lastSentMinions.get(m.id);
          if (!pm || pm.archId !== m.archId) {
            spawnedM.push(m);
            this.lastSentMinions.set(m.id, { ...m });
          } else {
            const md: NetMinionDelta = { id: m.id };
            let mChanged = false;
            if (Math.abs(m.x - pm.x) >= 2) {
              md.x = m.x;
              pm.x = m.x;
              mChanged = true;
            }
            if (Math.abs(m.y - pm.y) >= 2) {
              md.y = m.y;
              pm.y = m.y;
              mChanged = true;
            }
            if (m.face !== pm.face) {
              md.face = m.face;
              pm.face = m.face;
              mChanged = true;
            }
            if (m.hp !== pm.hp) {
              md.hp = m.hp;
              pm.hp = m.hp;
              mChanged = true;
            }
            if (m.maxHp !== pm.maxHp) {
              md.maxHp = m.maxHp;
              pm.maxHp = m.maxHp;
              mChanged = true;
            }
            if (mChanged) deltaM.push(md);
          }
        }
        this.lastSentMinions.forEach((_v, id) => {
          if (!curIds.has(id)) {
            removedM.push(id);
            this.lastSentMinions.delete(id);
          }
        });

        if (spawnedM.length > 0) {
          msg.minions = spawnedM;
          changed = true;
        }
        if (deltaM.length > 0) {
          msg.minionDeltas = deltaM;
          changed = true;
        }
        if (removedM.length > 0) {
          msg.minionsRemoved = removedM;
          changed = true;
        }
      }

      if (q.hp !== prev.hp) {
        msg.hp = q.hp;
        changed = true;
      }
      if (q.maxHp !== prev.maxHp) {
        msg.maxHp = q.maxHp;
        changed = true;
      }
      if (q.spectral !== prev.spectral) {
        msg.spectral = q.spectral;
        changed = true;
      }
      if (q.downed !== prev.downed) {
        msg.downed = q.downed;
        changed = true;
      }
      if (q.activeAurasKey !== prev.activeAurasKey) {
        msg.activeAuras = sortedAuras;
        changed = true;
      }
      if (q.auraEffPct !== prev.auraEffPct) {
        msg.auraEffPct = q.auraEffPct;
        changed = true;
      }
      if (q.lvl !== prev.lvl) {
        msg.lvl = q.lvl;
        changed = true;
      }
      if (q.prestige !== prev.prestige) {
        msg.prestige = q.prestige;
        changed = true;
      }
      if (q.rarityLuck !== prev.rarityLuck) {
        msg.rarityLuck = q.rarityLuck;
        changed = true;
      }
    }

    if (!changed) {
      this.seq--;
      return;
    }

    this.lastMoveEmitAt = now;
    // Update cached state ONLY for fields we actually sent so deadband accumulation stays accurate!
    if (fullSend || !this.lastSentPlayer) {
      this.lastSentPlayer = q;
    } else {
      const lp = this.lastSentPlayer;
      if (msg.x !== undefined) lp.x = msg.x;
      if (msg.y !== undefined) lp.y = msg.y;
      if (msg.vx !== undefined) lp.vx = msg.vx;
      if (msg.vy !== undefined) lp.vy = msg.vy;
      if (msg.face !== undefined) lp.face = msg.face;
      if (msg.aimAngle !== undefined) lp.aimAngle = msg.aimAngle;
      if (msg.onGround !== undefined) lp.onGround = msg.onGround;
      if (msg.roll !== undefined) lp.roll = msg.roll;
      if (msg.swing !== undefined) lp.swing = msg.swing;
      if (msg.hp !== undefined) lp.hp = msg.hp;
      if (msg.maxHp !== undefined) lp.maxHp = msg.maxHp;
      if (msg.es !== undefined) lp.es = msg.es;
      if (msg.maxEs !== undefined) lp.maxEs = msg.maxEs;
      if (msg.spectral !== undefined) lp.spectral = msg.spectral;
      if (msg.downed !== undefined) lp.downed = msg.downed;
      if (msg.activeAuras !== undefined) lp.activeAurasKey = q.activeAurasKey;
      if (msg.auraEffPct !== undefined) lp.auraEffPct = msg.auraEffPct;
      if (msg.zoneId !== undefined) lp.zoneId = msg.zoneId;
      if (msg.lvl !== undefined) lp.lvl = msg.lvl;
      if (msg.prestige !== undefined) lp.prestige = msg.prestige;
      if (msg.rarityLuck !== undefined) lp.rarityLuck = msg.rarityLuck;
    }

    this.send(msg);
  }

  public emitCombatAction(action: CombatActionPayload): void {
    if (!this.connected || !this.inRoom) return;
    if (!this.hasRemotePeerInZone(action.zoneId)) return;
    this.send({
      type: 'combat:action',
      eventId: this.nextEventId('ca'),
      action
    });
  }

  public emitCombatHit(zoneId: string, enemyId: string, dmg: number, crit: boolean, _color?: string, status?: string): void {
    if (!this.connected || !this.inRoom || !enemyId || dmg <= 0) return;
    if (!this.hasRemotePeerInZone(zoneId)) return;
    const key = `${zoneId}:${enemyId}`;
    const existing = this.pendingHits.get(key);
    if (existing) {
      existing.dmg += dmg;
      if (crit) existing.crit = true;
      if (status) existing.status = status;
    } else {
      this.pendingHits.set(key, { zoneId, enemyId, dmg, crit, status });
    }
    if (this.hitFlushTimer === null) {
      this.hitFlushTimer = setTimeout(() => {
        this.flushPendingHits();
      }, 100);
    }
  }

  public emitEnemiesSync(
    zoneId: string,
    kills: number,
    need: number,
    door: boolean,
    roomCleared: boolean,
    enemies: NetEnemyState[],
    fullResync = false,
    urgent = false
  ): void {
    if (!this.connected || !this.inRoom) return;
    if (!fullResync && !this.hasRemotePeerInZone(zoneId)) return;

    const now = performance.now();
    const minInterval = fullResync ? 0 : urgent ? ENEMY_URGENT_INTERVAL_MS : ENEMY_SYNC_INTERVAL_MS;
    if (now - this.lastEnemySyncAt < minInterval) {
      // Never lose an urgent combat HP/spawn/kill delta — mark pending so next tick flushes as soon as the window opens!
      if (urgent) this.pendingUrgentEnemyFlush = true;
      return;
    }

    const zoneReset = fullResync || this.lastEnemyZone !== zoneId || !this.lastEnemyMeta;
    if (zoneReset) {
      this.pendingUrgentEnemyFlush = false;
      this.lastEnemySyncAt = now;
      if (this.lastEnemyZone !== zoneId) this.enemySyncSeq = 0;
      this.enemySyncSeq++;
      this.lastEnemyZone = zoneId;
      this.lastEnemyMeta = { kills, need, door, roomCleared };
      this.lastSentEnemies.clear();
      const quantized: NetEnemyState[] = enemies.map((e) => {
        const qe: NetEnemyState = {
          ...e,
          x: Math.round(e.x),
          y: Math.round(e.y),
          vx: Math.round(e.vx),
          vy: Math.round(e.vy),
          hp: Math.round(e.hp),
          max: Math.round(e.max)
        };
        this.lastSentEnemies.set(qe.id, qe);
        return qe;
      });
      this.send({
        type: 'enemies:sync',
        zoneId,
        full: true,
        seq: this.enemySyncSeq,
        kills,
        need,
        door,
        roomCleared,
        enemies: quantized
      });
      return;
    }

    // Strict delta sync: send static enemy metadata ONLY for newly spawned enemies,
    // send compact dynamic diffs ONLY for enemies that changed, and IDs for removed enemies!
    const nextSeq = this.enemySyncSeq + 1;
    const msg: Extract<ClientNetMessage, { type: 'enemies:sync' }> = {
      type: 'enemies:sync',
      zoneId,
      seq: nextSeq
    };
    let hasChanges = false;
    const prevMeta = this.lastEnemyMeta!;
    if (kills !== prevMeta.kills) {
      msg.kills = kills;
      prevMeta.kills = kills;
      hasChanges = true;
    }
    if (need !== prevMeta.need) {
      msg.need = need;
      prevMeta.need = need;
      hasChanges = true;
    }
    if (door !== prevMeta.door) {
      msg.door = door;
      prevMeta.door = door;
      hasChanges = true;
    }
    if (roomCleared !== prevMeta.roomCleared) {
      msg.roomCleared = roomCleared;
      prevMeta.roomCleared = roomCleared;
      hasChanges = true;
    }

    const curIds = new Set<string>();
    const spawned: NetEnemyState[] = [];
    const updated: NetEnemyDelta[] = [];
    const removed: string[] = [];

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      const qx = Math.round(e.x);
      const qy = Math.round(e.y);
      const qvx = Math.round(e.vx);
      const qvy = Math.round(e.vy);
      const qhp = Math.round(e.hp);
      const qmax = Math.round(e.max);
      curIds.add(e.id);
      const prev = this.lastSentEnemies.get(e.id);
      if (!prev) {
        const qe: NetEnemyState = { ...e, x: qx, y: qy, vx: qvx, vy: qvy, hp: qhp, max: qmax };
        spawned.push(qe);
        this.lastSentEnemies.set(e.id, qe);
      } else {
        const d: NetEnemyDelta = { id: e.id };
        let eChanged = false;
        if (Math.abs(qx - prev.x) >= 2) {
          d.x = qx;
          prev.x = qx;
          eChanged = true;
        }
        if (Math.abs(qy - prev.y) >= 2) {
          d.y = qy;
          prev.y = qy;
          eChanged = true;
        }
        if (Math.abs(qvx - prev.vx) >= 8 || (qvx === 0) !== (prev.vx === 0)) {
          d.vx = qvx;
          prev.vx = qvx;
          eChanged = true;
        }
        if (Math.abs(qvy - prev.vy) >= 8 || (qvy === 0) !== (prev.vy === 0)) {
          d.vy = qvy;
          prev.vy = qvy;
          eChanged = true;
        }
        if (qhp !== prev.hp) {
          d.hp = qhp;
          prev.hp = qhp;
          eChanged = true;
        }
        if (qmax !== prev.max) {
          d.max = qmax;
          prev.max = qmax;
          eChanged = true;
        }
        if (e.face !== prev.face) {
          d.face = e.face;
          prev.face = e.face;
          eChanged = true;
        }
        if (Boolean(e.spiritShield) !== Boolean(prev.spiritShield)) {
          d.spiritShield = Boolean(e.spiritShield);
          prev.spiritShield = Boolean(e.spiritShield);
          eChanged = true;
        }
        if (Boolean(e.phaseInvuln) !== Boolean(prev.phaseInvuln)) {
          d.phaseInvuln = Boolean(e.phaseInvuln);
          prev.phaseInvuln = Boolean(e.phaseInvuln);
          eChanged = true;
        }
        if (eChanged) updated.push(d);
      }
    }

    this.lastSentEnemies.forEach((_v, id) => {
      if (!curIds.has(id)) {
        removed.push(id);
        this.lastSentEnemies.delete(id);
      }
    });

    if (spawned.length > 0) {
      msg.spawned = spawned;
      hasChanges = true;
    }
    if (updated.length > 0) {
      msg.updated = updated;
      hasChanges = true;
    }
    if (removed.length > 0) {
      msg.removed = removed;
      hasChanges = true;
    }

    this.pendingUrgentEnemyFlush = false;
    if (!hasChanges) return; // Nothing changed -> 0 bytes sent!
    this.enemySyncSeq = nextSeq;
    this.lastEnemySyncAt = now;
    this.send(msg);
  }

  public requestEnemiesSync(zoneId: string): void {
    if (!this.connected || !this.inRoom) return;
    const now = performance.now();
    if (now - this.lastEnemyResyncReqAt < 350) return;
    this.lastEnemyResyncReqAt = now;
    this.send({ type: 'enemies:request', zoneId });
  }

  public emitEnemyAttack(attack: EnemyAttackPayload): void {
    if (!this.connected || !this.inRoom) return;
    if (!this.hasRemotePeerInZone(attack.zoneId)) return;
    const { col: _omitCol, ...compactAttack } = attack;
    this.send({
      type: 'enemy:attack',
      eventId: this.nextEventId('ea'),
      attack: compactAttack
    });
  }

  public emitEnemyKilled(kill: EnemyKilledPayload): void {
    if (!this.connected || !this.inRoom) return;
    if (!this.hasRemotePeerInZone(kill.zoneId)) return;
    this.flushPendingHits();
    // Remove killed enemy from host delta cache immediately so a subsequent sync never resurrects it
    this.lastSentEnemies.delete(kill.enemyId);
    const { col: _omitCol, ...compactKill } = kill;
    this.send({
      type: 'enemy:killed',
      eventId: `ek_${kill.zoneId}_${kill.enemyId}`,
      kill: compactKill
    });
  }

  public emitEnemySpiritBreak(zoneId: string, enemyId: string): void {
    if (!this.connected || !this.inRoom || !enemyId) return;
    if (!this.hasRemotePeerInZone(zoneId)) return;
    this.send({
      type: 'enemy:spirit_break',
      eventId: this.nextEventId(`sb_${enemyId}`),
      zoneId,
      enemyId
    });
  }

  public emitRevive(targetPlayerId: string): void {
    if (!this.connected || !this.inRoom || !targetPlayerId) return;
    this.send({
      type: 'coop:revive',
      eventId: this.nextEventId(`rev_${targetPlayerId}`),
      targetPlayerId
    });
  }

  public emitPartyWipe(zoneId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'coop:party_wipe',
      eventId: this.nextEventId('wipe'),
      zoneId
    });
  }

  public emitProgressSync(progress: CoopProgressPayload): void {
    if (!this.connected || !this.inRoom || this.playerCount <= 1) return;
    const key = `${progress.deep}|${progress.region}|${progress.storyAct}|${progress.best}|${progress.overflowUnlocked ? 1 : 0}|${progress.bossKilled || ''}`;
    if (!progress.bossKilled && key === this.lastSentProgressKey) return;
    this.lastSentProgressKey = key;
    this.send({
      type: 'coop:progress',
      eventId: this.nextEventId('prog'),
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
    this.send({ type: 'drop:claim', eventId: this.nextEventId(`dc_${dropId}`), dropId });
  }

  public sendChat(text: string): void {
    if (!this.connected || !this.inRoom) return;
    const clean = text.trim().slice(0, 160);
    if (!clean) return;
    this.send({ type: 'chat:send', eventId: this.nextEventId('chat'), text: clean });
  }

  public requestTrade(targetPlayerId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:request', eventId: this.nextEventId('trq'), targetPlayerId });
  }

  public respondTrade(tradeId: string, accept: boolean): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:respond', eventId: this.nextEventId('trs'), tradeId, accept });
  }

  public updateTradeOffer(tradeId: string, offer: TradeOfferPayload): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:update', eventId: this.nextEventId('tru'), tradeId, offer });
  }

  public lockTrade(tradeId: string, locked: boolean): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:lock', eventId: this.nextEventId('trl'), tradeId, locked });
  }

  public confirmTrade(tradeId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:confirm', eventId: this.nextEventId('trc'), tradeId });
  }

  public cancelTrade(tradeId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({ type: 'trade:cancel', eventId: this.nextEventId('trx'), tradeId });
  }

  public openHubAstrolabePortal(portalId: string, astrolabe: any, x: number, y: number): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'hub:open_astrolabe',
      eventId: this.nextEventId('hap'),
      portalId,
      astrolabe,
      x: Math.round(x),
      y: Math.round(y)
    });
  }

  public closeHubAstrolabePortal(portalId: string): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'hub:close_astrolabe',
      eventId: this.nextEventId('hcp'),
      portalId
    });
  }

  public syncAstrolabeChart(chart: AstrolabeChartState | null | undefined): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    const clean = sanitizeAstrolabeChart(chart);
    if (!clean) return;
    this.hostAstrolabeChart = clean;
    this.hostAstrolabeChartHostId = this.localPlayerId;
    this.send({
      type: 'astrolabe_chart:sync',
      eventId: this.nextEventId('acs'),
      chart: clean
    });
  }

  public emitSpiteBatch(deltaSpite: number, totalSpite: number): void {
    if (!this.connected || !this.inRoom || deltaSpite <= 0) return;
    this.send({
      type: 'spite:batch',
      eventId: this.nextEventId('spb'),
      deltaSpite: Math.floor(deltaSpite),
      totalSpite: Math.floor(totalSpite)
    });
  }

  // === LEAN EVENT-DRIVEN CISTERN RAID SYNC HELPERS ===
  private lastRaidZoneEmitAt = 0;
  private lastRaidBossHpPct = -1;
  private lastRaidBossPhase = -1;

  public resetRaidSyncState(): void {
    this.lastRaidZoneEmitAt = 0;
    this.lastRaidBossHpPct = -1;
    this.lastRaidBossPhase = -1;
  }

  public isPartyLeader(): boolean {
    if (!this.inRoom || !this.localPlayerId) return true;
    return this.leaderId === this.localPlayerId;
  }

  public emitRaidStageStart(
    runId: string,
    stage: number,
    seed: number,
    symbolSeq: string[],
    practice: boolean,
    segmentId?: string,
    spawnSide?: 'west' | 'east' | 'door',
    preserveCleared?: boolean
  ): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    this.resetRaidSyncState();
    this.send({
      type: 'raid:stage_start',
      eventId: this.nextEventId('rst'),
      runId,
      stage,
      segmentId,
      seed,
      symbolSeq,
      practice,
      spawnSide,
      preserveCleared
    });
  }

  public emitRaidInteract(
    kind:
      | 'brazier'
      | 'statue'
      | 'relic'
      | 'pedestal'
      | 'gate'
      | 'pull'
      | 'sym_drop'
      | 'sym_pickup'
      | 'sym_dunk'
      | 'oracle_attune'
      | 'conduit'
      | 'side_key'
      | 'vault_node'
      | 'room_nav'
      | 'segment'
      | 'stele',
    id: string,
    token?: string
  ): string {
    const tok = token || `${kind}_${id}_${this.nextEventId('rk')}`;
    if (this.connected && this.inRoom) {
      this.send({
        type: 'raid:interact',
        eventId: this.nextEventId('ri'),
        kind,
        id,
        token: tok
      });
    }
    return tok;
  }

  public emitRaidInteractResult(
    kind:
      | 'brazier'
      | 'statue'
      | 'relic'
      | 'pedestal'
      | 'gate'
      | 'pull'
      | 'sym_drop'
      | 'sym_pickup'
      | 'sym_dunk'
      | 'oracle_attune'
      | 'conduit'
      | 'side_key'
      | 'vault_node'
      | 'room_nav'
      | 'segment'
      | 'stele',
    id: string,
    token: string,
    success: boolean,
    nextIdx: number,
    byPlayerId: string
  ): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    this.send({
      type: 'raid:interact_result',
      eventId: this.nextEventId('rr'),
      kind,
      id,
      token,
      success,
      nextIdx,
      byPlayerId
    });
  }

  /** Quantized 0..1000 HP pct, emitted ONLY on >=0.5% change or phase transition */
  public emitRaidBossHp(hpPctRatio: number, phase: number, force = false): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    const qPct = Math.max(0, Math.min(1000, Math.round(hpPctRatio * 1000)));
    if (!force && phase === this.lastRaidBossPhase && Math.abs(qPct - this.lastRaidBossHpPct) < 5) {
      return;
    }
    this.lastRaidBossHpPct = qPct;
    this.lastRaidBossPhase = phase;
    this.send({ type: 'raid:boss_hp', hpPct: qPct, phase });
  }

  /** Quantized integer raid zones & authoritative symbol relic state, hard-capped at max 5 Hz (200ms) */
  public emitRaidZoneUpdate(
    stillWaterX: number,
    riptides: number[],
    waterY: number,
    instab: number,
    extra?: {
      stillWaterY?: number;
      segmentId?: string;
      arenaPhase?: number;
      twinsState?: 'A' | 'B' | 'C';
      mirrorShield?: boolean;
      stillWaterHeld?: boolean;
      pillarSeq?: string[];
      symbolRelics?: {
        id: string;
        symbol: string;
        order: number;
        x: number;
        y: number;
        heldBy?: string | null;
        dunked?: boolean;
        expireTimer?: number;
      }[];
      conduitSlammed?: boolean;
      sideKeyFound?: boolean;
      dunkedCount?: number;
      floodInset?: number;
      stage1SeqStarted?: boolean;
      wardenRitual?: {
        phase: 'playback' | 'listen' | 'resetting' | 'dps';
        round: number;
        seq: number[];
        step: number;
        dpsT?: number;
        seqCursor?: number;
        playbackActiveIdx?: number;
        wrongFlashIdx?: number;
        wrongFlashT?: number;
        chainBreaks?: number;
        wardenState?: 'sealed' | 'breached' | 'collapse';
      };
      safeZone?: { x: number; y: number; r: number; active: boolean; warning?: boolean };
    },
    force = false
  ): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    const now = performance.now();
    if (!force && now - this.lastRaidZoneEmitAt < 200) return;
    this.lastRaidZoneEmitAt = now;
    this.send({
      type: 'raid:zone_update',
      stillWaterX: Math.round(stillWaterX),
      stillWaterY: extra?.stillWaterY !== undefined ? Math.round(extra.stillWaterY) : undefined,
      riptides: riptides.map((x) => Math.round(x)),
      waterY: Math.round(waterY),
      instab: Math.round(instab),
      ...(extra || {})
    });
  }

  public emitRaidWhisper(
    text: string,
    durationSec = 5,
    whisperId?: string,
    replace = false,
    source?: 'cistern' | 'boss',
    speaker?: string
  ): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader() || !text) return;
    this.send({
      type: 'raid:whisper',
      eventId: this.nextEventId('rwh'),
      text: text.slice(0, 140),
      durationSec,
      whisperId: whisperId ? whisperId.slice(0, 48) : undefined,
      replace,
      source: source === 'boss' ? 'boss' : 'cistern',
      speaker: speaker ? speaker.slice(0, 36) : undefined
    });
  }

  public emitRaidTwinsState(
    state: 'A' | 'B' | 'C',
    transitionT: number,
    stillWaterX: number,
    stillWaterY: number,
    irisOpen: boolean
  ): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    this.send({
      type: 'raid:twins_state',
      eventId: this.nextEventId('rtw'),
      state,
      transitionT: Math.round(transitionT * 10) / 10,
      stillWaterX: Math.round(stillWaterX),
      stillWaterY: Math.round(stillWaterY),
      irisOpen
    });
  }

  public emitRaidPull(stage: number, countdown: number): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    this.send({ type: 'raid:pull', eventId: this.nextEventId('rpl'), stage, countdown });
  }

  public emitRaidWipe(
    reason: string,
    stage: number,
    wipes: number,
    stats: { label: string; value: string; accent?: string }[],
    isDisconnectHalt = false
  ): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    this.send({
      type: 'raid:wipe',
      eventId: this.nextEventId('rwp'),
      reason,
      stage,
      wipes,
      stats,
      isDisconnectHalt
    });
  }

  public emitRaidCheckpoint(stage: number): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    this.send({ type: 'raid:checkpoint', eventId: this.nextEventId('rck'), stage });
  }

  public emitRaidComplete(
    runId: string,
    timeSec: number,
    wipes: number,
    deaths: number,
    practice: boolean,
    triumphs: string[]
  ): void {
    if (!this.connected || !this.inRoom || !this.isPartyLeader()) return;
    this.send({
      type: 'raid:complete',
      eventId: this.nextEventId('rcm'),
      runId,
      timeSec,
      wipes,
      deaths,
      practice,
      triumphs
    });
  }

  /** Bandwidth-lean: ONLY fires when one or more Triumphs actually complete client-side (never sends progress). */
  public emitTriumphCompleted(triumphIds: string[], totalCompleted: number, totalPoints: number): void {
    if (!this.connected || !this.inRoom || !Array.isArray(triumphIds) || triumphIds.length === 0) return;
    this.send({
      type: 'triumph:completed',
      eventId: this.nextEventId('tri'),
      triumphIds: triumphIds.slice(0, 12),
      totalCompleted,
      totalPoints
    });
  }

  /** Bandwidth-lean: ONLY fires when the player equips or unequips an unlocked Title. */
  public emitTitleEquipped(titleId: string | null): void {
    if (!this.connected || !this.inRoom) return;
    this.send({
      type: 'title:equipped',
      eventId: this.nextEventId('ttl'),
      titleId
    });
  }

  /** Broadcasts full hero profile (sprite, appearance, gear visuals, name, class, race, level, prestige, title) on character switch or customization. */
  public emitProfileUpdate(profile: {
    name: string;
    cls: PlayerPresence['cls'];
    race: string;
    lvl: number;
    prestige: number;
    rarityLuck: number;
    equippedTitle?: string | null;
    appearance?: Record<string, any>;
    gearVisuals?: PlayerPresence['gearVisuals'];
    hp?: number;
    maxHp?: number;
    es?: number;
    maxEs?: number;
    spectral?: boolean;
    activeAuras?: string[];
    auraEffPct?: number;
  }): void {
    if (!this.connected || !this.inRoom) return;
    // Reset delta cache so the very next movement tick also syncs fresh vitals/minions cleanly
    this.lastSentPlayer = null;
    this.lastSentMinions.clear();
    this.send({
      type: 'player:profile',
      eventId: this.nextEventId('prf'),
      name: profile.name,
      cls: profile.cls,
      race: profile.race,
      lvl: profile.lvl,
      prestige: profile.prestige,
      rarityLuck: profile.rarityLuck,
      equippedTitle: profile.equippedTitle ?? null,
      appearance: profile.appearance,
      gearVisuals: profile.gearVisuals,
      hp: profile.hp,
      maxHp: profile.maxHp,
      es: profile.es,
      maxEs: profile.maxEs,
      spectral: profile.spectral,
      activeAuras: profile.activeAuras,
      auraEffPct: profile.auraEffPct
    });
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
    if (msg.type === 'batch' && Array.isArray(msg.msgs)) {
      for (let i = 0; i < msg.msgs.length; i++) {
        this.handleServerMessage(msg.msgs[i]);
      }
      return;
    }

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
      this.clearReconnectTimer();
      this.reconnectAttempts = 0;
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
      this.lastRoomId = msg.snapshot.roomId;
      this.leaderId = msg.snapshot.leaderId || '';
      this.playerCount = Math.max(1, msg.snapshot.playerCount || Object.keys(msg.snapshot.players).length);
      this.minPlayerLvl = msg.snapshot.minPlayerLvl || 1;
      this.combinedRarity = msg.snapshot.combinedRarity || 0;
      this.sharedDrops = { ...(msg.snapshot.groundDrops || {}) };
      this.hubPortals = { ...(msg.snapshot.astrolabePortals || {}) };
      this.hostAstrolabeChart = sanitizeAstrolabeChart(msg.snapshot.astrolabeChart);
      this.hostAstrolabeChartHostId = msg.snapshot.astrolabeChartHostId || msg.snapshot.leaderId || '';
      const leaderObj = msg.snapshot.players[this.hostAstrolabeChartHostId];
      this.hostAstrolabeChartHostName = leaderObj?.name || 'Host';
      const allP = Object.values(msg.snapshot.players);
      if (msg.localPlayerId) {
        this.localPlayerId = msg.localPlayerId;
      } else {
        const latest = allP.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
        if (latest) this.localPlayerId = latest.playerId;
      }
      this.remotePlayers = {};
      this.motionTracks.clear();
      this.resetDeltaCaches();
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
      // Clear local delta cache so our next movement tick syncs cleanly to the newly joined teammate
      this.lastSentPlayer = null;
      this.lastSentMinions.clear();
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
      const prefix = `${msg.playerId}:`;
      this.remoteMinionRender.forEach((_v, k) => {
        if (k.startsWith(prefix)) this.remoteMinionRender.delete(k);
      });
    } else if (msg.type === 'player:delta') {
      const rp = this.remotePlayers[msg.playerId];
      if (rp) {
        let spatialChanged = false;
        if (msg.x !== undefined) {
          rp.x = msg.x;
          spatialChanged = true;
        }
        if (msg.y !== undefined) {
          rp.y = msg.y;
          spatialChanged = true;
        }
        if (msg.vx !== undefined) {
          rp.vx = msg.vx;
          spatialChanged = true;
        }
        if (msg.vy !== undefined) {
          rp.vy = msg.vy;
          spatialChanged = true;
        }
        if (msg.face !== undefined) {
          rp.face = msg.face;
          spatialChanged = true;
        }
        if (msg.aimAngle !== undefined) {
          rp.aimAngle = msg.aimAngle;
          spatialChanged = true;
        }
        if (msg.onGround !== undefined) {
          rp.onGround = msg.onGround;
          spatialChanged = true;
        }
        if (msg.roll !== undefined) {
          rp.roll = msg.roll;
          spatialChanged = true;
        }
        if (msg.swing !== undefined) {
          rp.swing = msg.swing;
          spatialChanged = true;
        }
        if (msg.hp !== undefined) rp.hp = msg.hp;
        if (msg.maxHp !== undefined) rp.maxHp = msg.maxHp;
        if (msg.es !== undefined) rp.es = msg.es;
        if (msg.maxEs !== undefined) rp.maxEs = msg.maxEs;
        if (msg.spectral !== undefined) rp.spectral = msg.spectral;
        if (msg.downed !== undefined) rp.downed = Boolean(msg.downed);
        if (Array.isArray(msg.activeAuras)) rp.activeAuras = msg.activeAuras;
        if (msg.auraEffPct !== undefined) rp.auraEffPct = msg.auraEffPct;

        // Apply sparse minion updates (spawned / deltas / removed) onto cached remote minions
        if (Array.isArray(msg.minions)) {
          if (Array.isArray(msg.minionDeltas) || Array.isArray(msg.minionsRemoved)) {
            const cur = Array.isArray(rp.minions) ? [...rp.minions] : [];
            msg.minions.forEach((nm) => {
              const idx = cur.findIndex((cm) => cm.id === nm.id);
              if (idx >= 0) cur[idx] = nm;
              else cur.push(nm);
            });
            rp.minions = cur;
          } else {
            rp.minions = msg.minions;
          }
        }
        if (Array.isArray(msg.minionDeltas) && Array.isArray(rp.minions)) {
          for (const md of msg.minionDeltas) {
            const existing = rp.minions.find((m) => m.id === md.id);
            if (!existing) continue;
            if (md.x !== undefined) existing.x = md.x;
            if (md.y !== undefined) existing.y = md.y;
            if (md.face !== undefined) existing.face = md.face;
            if (md.hp !== undefined) existing.hp = md.hp;
            if (md.maxHp !== undefined) existing.maxHp = md.maxHp;
          }
        }
        if (Array.isArray(msg.minionsRemoved) && Array.isArray(rp.minions)) {
          const remSet = new Set(msg.minionsRemoved);
          rp.minions = rp.minions.filter((m) => !remSet.has(m.id));
          remSet.forEach((mid) => this.remoteMinionRender.delete(`${msg.playerId}:${mid}`));
        }

        const zoneChanged = msg.zoneId !== undefined && msg.zoneId !== rp.zoneId;
        if (msg.zoneId !== undefined) {
          if (zoneChanged) spatialChanged = true;
          rp.zoneId = msg.zoneId;
        }
        if (msg.lvl !== undefined) rp.lvl = msg.lvl;
        if (msg.prestige !== undefined) rp.prestige = msg.prestige;
        if (msg.rarityLuck !== undefined) rp.rarityLuck = msg.rarityLuck;
        rp.updatedAt = Date.now();
        if (spatialChanged) {
          this.pushRemoteSample(
            msg.playerId,
            rp.zoneId,
            rp.x,
            rp.y,
            rp.vx || 0,
            rp.vy || 0,
            rp.face,
            rp.aimAngle,
            rp.onGround,
            rp.roll,
            rp.swing,
            zoneChanged ? undefined : msg.seq
          );
        }
      }
    } else if (msg.type === 'enemies:sync_broadcast') {
      // Enforce full-before-delta ordering and recover from dropped sequence numbers automatically
      if (msg.full) {
        this.receivedFullEnemyZone = msg.zoneId;
        this.lastEnemyRecvSeq = typeof msg.seq === 'number' ? msg.seq : 0;
      } else {
        if (this.receivedFullEnemyZone !== msg.zoneId) {
          this.requestEnemiesSync(msg.zoneId);
          return;
        }
        if (typeof msg.seq === 'number' && this.lastEnemyRecvSeq > 0) {
          if (msg.seq <= this.lastEnemyRecvSeq) return; // Discard stale/duplicate delta
          if (msg.seq > this.lastEnemyRecvSeq + 1) {
            // Packet gap detected: apply current delta smoothly AND request a full resync
            this.requestEnemiesSync(msg.zoneId);
          }
          this.lastEnemyRecvSeq = msg.seq;
        }
      }
    } else if (msg.type === 'zone:seed_sync') {
      if (this.snapshot && msg.zoneSeeds) {
        this.snapshot.zoneSeeds = { ...(this.snapshot.zoneSeeds || {}), ...msg.zoneSeeds };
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
    } else if (msg.type === 'drop:zone_cleared') {
      Object.keys(this.sharedDrops).forEach((did) => {
        if (this.sharedDrops[did]?.zoneId === msg.zoneId) {
          delete this.sharedDrops[did];
        }
      });
    } else if (msg.type === 'chat:broadcast') {
      this.chatLog.push({ name: msg.name, text: msg.text, at: msg.at });
      if (this.chatLog.length > 40) this.chatLog.shift();
    } else if (msg.type === 'trade:incoming' || msg.type === 'trade:state') {
      this.activeTrade = msg.trade;
    } else if (msg.type === 'trade:complete' || msg.type === 'trade:cancelled') {
      this.activeTrade = null;
    } else if (msg.type === 'hub:astrolabe_portal') {
      this.hubPortals[msg.portal.portalId] = msg.portal;
    } else if (msg.type === 'hub:astrolabe_closed') {
      delete this.hubPortals[msg.portalId];
    } else if (msg.type === 'astrolabe_chart:updated') {
      if (msg.hostId === this.localPlayerId && !msg.chart && this.isPartyLeader()) {
        // Keep our own chart; we are already syncing it as the newly promoted host
      } else {
        this.hostAstrolabeChart = sanitizeAstrolabeChart(msg.chart);
        this.hostAstrolabeChartHostId = msg.hostId || '';
        this.hostAstrolabeChartHostName = msg.hostName || 'Host';
      }
    } else if (msg.type === 'title:updated') {
      const rp = this.remotePlayers[msg.playerId];
      if (rp) rp.equippedTitle = msg.titleId;
    } else if (msg.type === 'player:profile_updated') {
      const rp = this.remotePlayers[msg.playerId];
      if (rp) {
        rp.name = msg.name;
        rp.cls = msg.cls;
        rp.race = msg.race;
        rp.lvl = msg.lvl;
        rp.prestige = msg.prestige;
        rp.rarityLuck = msg.rarityLuck;
        rp.equippedTitle = msg.equippedTitle ?? null;
        rp.appearance = msg.appearance;
        rp.gearVisuals = msg.gearVisuals;
        if (msg.hp !== undefined) rp.hp = msg.hp;
        if (msg.maxHp !== undefined) rp.maxHp = msg.maxHp;
        if (msg.es !== undefined) rp.es = msg.es;
        if (msg.maxEs !== undefined) rp.maxEs = msg.maxEs;
        if (msg.spectral !== undefined) rp.spectral = msg.spectral;
        if (Array.isArray(msg.activeAuras)) rp.activeAuras = msg.activeAuras;
        if (msg.auraEffPct !== undefined) rp.auraEffPct = msg.auraEffPct;
        rp.updatedAt = Date.now();
      }
    } else if (msg.type === 'triumph:announced') {
      const cnt = msg.triumphIds.length;
      const summary = cnt === 1 ? `unlocked a Triumph!` : `unlocked ${cnt} Triumphs!`;
      this.chatLog.push({
        name: '✦ Record Book',
        text: `${msg.name} ${summary} (${msg.totalCompleted} total · ${msg.totalPoints} pts)`,
        at: Date.now()
      });
      if (this.chatLog.length > 40) this.chatLog.shift();
    } else if (msg.type === 'error') {
      this.connecting = false;
      this.lastError = msg.message;
      // If room expired during auto-reconnect, stop retrying
      if (msg.code === 'NO_ROOM' || msg.code === 'VERSION_MISMATCH' || msg.code === 'ROOM_FULL') {
        this.clearReconnectTimer();
        this.lastRoomId = '';
      }
    }

    this.onEvent?.(msg);
  }
}
