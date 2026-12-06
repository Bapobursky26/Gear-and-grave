/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  MULTIPLAYER_ENABLED,
  type ClientNetMessage,
  type PlayerPresence,
  type RoomStateSnapshot,
  type RoomSummary,
  type ServerNetMessage,
  type SharedGroundDrop,
  type TradeOfferPayload,
  type TradeSessionState
} from './protocol';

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
  private customServerBase = '';

  public connected = false;
  public connecting = false;
  public inRoom = false;
  public roomId = '';
  public localPlayerId = '';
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

  public async pingServer(): Promise<{ ok: boolean; latencyMs?: number; rooms?: number; error?: string }> {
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
        return { ok: true, latencyMs: Math.round(performance.now() - started), rooms: Number(data.rooms) || 0 };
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
        this.remotePlayers = {};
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
    this.snapshot = null;
    this.remotePlayers = {};
    this.sharedDrops = {};
    this.activeTrade = null;
    this.playerCount = 1;
    this.minPlayerLvl = 1;
    this.combinedRarity = 0;
  }

  public emitMovement(payload: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    face: -1 | 1;
    hp: number;
    maxHp: number;
    es: number;
    maxEs: number;
    spectral: boolean;
    zoneId: string;
    lvl: number;
    prestige: number;
    rarityLuck: number;
  }): void {
    if (!this.connected || !this.inRoom) return;
    const now = performance.now();
    if (now - this.lastMoveEmitAt < 55) return; // ~18Hz
    this.lastMoveEmitAt = now;
    this.send({
      type: 'player:move',
      seq: ++this.seq,
      x: Math.round(payload.x),
      y: Math.round(payload.y),
      vx: Math.round(payload.vx),
      vy: Math.round(payload.vy),
      face: payload.face,
      hp: Math.round(payload.hp),
      maxHp: Math.round(payload.maxHp),
      es: Math.round(payload.es),
      maxEs: Math.round(payload.maxEs),
      spectral: payload.spectral,
      zoneId: payload.zoneId,
      lvl: payload.lvl,
      prestige: payload.prestige,
      rarityLuck: Math.round(payload.rarityLuck)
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
      this.snapshot = msg.snapshot;
      this.inRoom = true;
      this.roomId = msg.snapshot.roomId;
      this.playerCount = Math.max(1, msg.snapshot.playerCount || Object.keys(msg.snapshot.players).length);
      this.minPlayerLvl = msg.snapshot.minPlayerLvl || 1;
      this.combinedRarity = msg.snapshot.combinedRarity || 0;
      this.sharedDrops = { ...(msg.snapshot.groundDrops || {}) };
      // Identify our own server-assigned playerId (the newly added peer or matching name)
      const allP = Object.values(msg.snapshot.players);
      const latest = allP.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
      if (latest) this.localPlayerId = latest.playerId;
      this.remotePlayers = {};
      allP.forEach((p) => {
        if (p.playerId !== this.localPlayerId) this.remotePlayers[p.playerId] = p;
      });
    } else if (msg.type === 'room:meta') {
      this.playerCount = Math.max(1, msg.playerCount);
      this.minPlayerLvl = msg.minPlayerLvl || 1;
      this.combinedRarity = msg.combinedRarity || 0;
    } else if (msg.type === 'user:joined') {
      this.playerCount = Math.max(1, msg.playerCount);
      this.minPlayerLvl = msg.minPlayerLvl || 1;
      this.combinedRarity = msg.combinedRarity || 0;
      if (msg.player.playerId !== this.localPlayerId) {
        this.remotePlayers[msg.player.playerId] = msg.player;
      }
    } else if (msg.type === 'user:left') {
      this.playerCount = Math.max(1, msg.playerCount);
      this.minPlayerLvl = msg.minPlayerLvl || 1;
      this.combinedRarity = msg.combinedRarity || 0;
      delete this.remotePlayers[msg.playerId];
    } else if (msg.type === 'player:delta') {
      const rp = this.remotePlayers[msg.playerId];
      if (rp) {
        rp.x = msg.x;
        rp.y = msg.y;
        rp.vx = msg.vx;
        rp.vy = msg.vy;
        rp.face = msg.face;
        rp.hp = msg.hp;
        rp.maxHp = msg.maxHp;
        rp.es = msg.es;
        rp.maxEs = msg.maxEs;
        rp.spectral = msg.spectral;
        rp.zoneId = msg.zoneId;
        rp.lvl = msg.lvl;
        rp.prestige = msg.prestige;
        rp.rarityLuck = msg.rarityLuck;
        rp.updatedAt = Date.now();
      }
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
