/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from 'crypto';
import type {
  ClientNetMessage,
  PlayerPresence,
  RoomStateSnapshot,
  RoomSummary,
  ServerNetMessage,
  TradeOfferPayload,
  TradeSessionState
} from './protocol';

export interface PeerSocketLike {
  id: string;
  roomId?: string;
  lastChatAt?: number;
  send: (payload: string) => void;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function sanitizeText(s: unknown, maxLen: number): string {
  if (typeof s !== 'string') return '';
  return s
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeRoomCode(s: unknown): string {
  if (typeof s !== 'string') return '';
  return s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function clampNum(v: unknown, min: number, max: number, fallback = 0): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

function sanitizeOffer(raw: any): TradeOfferPayload {
  const gold = Math.floor(clampNum(raw?.gold, 0, 50_000_000, 0));
  const items = Array.isArray(raw?.items)
    ? raw.items.slice(0, 8).filter((it: any) => it && typeof it === 'object' && typeof it.name === 'string')
    : [];
  return { gold, items };
}

export class AuthoritativePartyHub {
  private rooms = new Map<string, RoomStateSnapshot & { createdAt: number; hostName: string }>();
  private socketsByRoom = new Map<string, Map<string, PeerSocketLike>>();
  private trades = new Map<string, TradeSessionState>();
  private readonly maxPartySize = 4;

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 20; attempt++) {
      const bytes = crypto.randomBytes(6);
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
      }
      if (!this.rooms.has(code)) return code;
    }
    return 'GG' + Date.now().toString(36).toUpperCase().slice(-4);
  }

  private recomputeMeta(room: RoomStateSnapshot): { playerCount: number; minPlayerLvl: number; combinedRarity: number } {
    const list = Object.values(room.players);
    const playerCount = list.length;
    if (playerCount === 0) {
      room.playerCount = 0;
      room.minPlayerLvl = 1;
      room.combinedRarity = 0;
      return { playerCount: 0, minPlayerLvl: 1, combinedRarity: 0 };
    }
    let minLvl = 999;
    let totalRarity = 0;
    list.forEach((p) => {
      if ((p.lvl || 1) < minLvl) minLvl = p.lvl || 1;
      totalRarity += Math.max(0, Math.round(p.rarityLuck || 0));
    });
    room.playerCount = playerCount;
    room.minPlayerLvl = minLvl === 999 ? 1 : minLvl;
    room.combinedRarity = totalRarity;
    return { playerCount, minPlayerLvl: room.minPlayerLvl, combinedRarity: totalRarity };
  }

  public listPublicRooms(): RoomSummary[] {
    const out: RoomSummary[] = [];
    this.rooms.forEach((r) => {
      if (!r.isPublic) return;
      const meta = this.recomputeMeta(r);
      if (meta.playerCount <= 0) return;
      out.push({
        roomId: r.roomId,
        name: r.name,
        hostName: r.hostName,
        zoneId: r.zoneId,
        areaLvl: r.areaLvl,
        playerCount: meta.playerCount,
        maxPlayers: this.maxPartySize,
        minPlayerLvl: meta.minPlayerLvl,
        combinedRarity: meta.combinedRarity,
        isPublic: r.isPublic,
        createdAt: r.createdAt
      });
    });
    return out.sort((a, b) => b.createdAt - a.createdAt).slice(0, 40);
  }

  public handleMessage(peer: PeerSocketLike, msg: ClientNetMessage): void {
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

    if (msg.type === 'room:list') {
      this.sendTo(peer, { type: 'room:list_res', rooms: this.listPublicRooms() });
      return;
    }

    if (msg.type === 'room:create') {
      if (peer.roomId) this.removePlayer(peer.roomId, peer.id);
      const code = this.generateRoomCode();
      const safeName = sanitizeText(msg.roomName, 36) || `${sanitizeText(msg.player?.name, 20) || 'Gleaner'}'s Party`;
      const hostName = sanitizeText(msg.player?.name, 24) || 'Gleaner';
      const room: RoomStateSnapshot & { createdAt: number; hostName: string } = {
        roomId: code,
        name: safeName,
        isPublic: Boolean(msg.isPublic),
        seed: crypto.randomInt(1, 1_000_000_000),
        zoneId: sanitizeText(msg.zoneId, 32) || 'whisperwood',
        areaLvl: Math.floor(clampNum(msg.areaLvl, 1, 120, 1)),
        prestigeLvl: Math.floor(clampNum(msg.player?.prestige, 0, 9999, 0)),
        players: {},
        groundDrops: {},
        playerCount: 0,
        minPlayerLvl: 1,
        combinedRarity: 0,
        tick: 0,
        createdAt: Date.now(),
        hostName
      };
      this.rooms.set(code, room);
      this.socketsByRoom.set(code, new Map());
      this.joinRoomInternal(peer, code, msg.player, msg.eventId);
      return;
    }

    if (msg.type === 'room:join') {
      const code = sanitizeRoomCode(msg.roomId);
      if (!code || !this.rooms.has(code)) {
        this.sendTo(peer, { type: 'error', code: 'ROOM_NOT_FOUND', message: `No active game found for code "${code || '?'}".` });
        return;
      }
      if (peer.roomId && peer.roomId !== code) this.removePlayer(peer.roomId, peer.id);
      this.joinRoomInternal(peer, code, msg.player, msg.eventId);
      return;
    }

    if (msg.type === 'room:leave') {
      if (peer.roomId) this.removePlayer(peer.roomId, peer.id, msg.eventId);
      return;
    }

    const roomId = peer.roomId;
    if (!roomId) return;
    const room = this.rooms.get(roomId);
    if (!room) return;
    const sender = room.players[peer.id];
    if (!sender) return;

    if (msg.type === 'player:move') {
      const prevLvl = sender.lvl;
      const prevRarity = sender.rarityLuck;
      sender.x = clampNum(msg.x, -200, 6000, sender.x);
      sender.y = clampNum(msg.y, -200, 3000, sender.y);
      sender.vx = clampNum(msg.vx, -1200, 1200, 0);
      sender.vy = clampNum(msg.vy, -1200, 1200, 0);
      sender.face = msg.face === -1 ? -1 : 1;
      sender.hp = clampNum(msg.hp, 0, 1_000_000, sender.hp);
      sender.maxHp = clampNum(msg.maxHp, 1, 1_000_000, sender.maxHp);
      sender.es = clampNum(msg.es, 0, 1_000_000, 0);
      sender.maxEs = clampNum(msg.maxEs, 0, 1_000_000, 0);
      sender.spectral = Boolean(msg.spectral);
      sender.zoneId = sanitizeText(msg.zoneId, 32) || sender.zoneId;
      sender.lvl = Math.floor(clampNum(msg.lvl, 1, 100, sender.lvl));
      sender.prestige = Math.floor(clampNum(msg.prestige, 0, 99999, sender.prestige));
      sender.rarityLuck = Math.floor(clampNum(msg.rarityLuck, 0, 10000, sender.rarityLuck));
      sender.updatedAt = Date.now();

      this.broadcast(
        roomId,
        {
          type: 'player:delta',
          playerId: sender.playerId,
          x: sender.x,
          y: sender.y,
          vx: sender.vx,
          vy: sender.vy,
          face: sender.face,
          hp: sender.hp,
          maxHp: sender.maxHp,
          es: sender.es,
          maxEs: sender.maxEs,
          spectral: sender.spectral,
          zoneId: sender.zoneId,
          lvl: sender.lvl,
          prestige: sender.prestige,
          rarityLuck: sender.rarityLuck
        },
        sender.playerId
      );

      if (prevLvl !== sender.lvl || prevRarity !== sender.rarityLuck) {
        const meta = this.recomputeMeta(room);
        this.broadcast(roomId, { type: 'room:meta', ...meta });
      }
      return;
    }

    if (msg.type === 'combat:hit') {
      const dmg = clampNum(msg.dmg, 0, 10_000_000, 0);
      const enemyIdx = Math.floor(clampNum(msg.enemyIdx, 0, 200, 0));
      this.broadcast(
        roomId,
        {
          type: 'combat:hit_broadcast',
          eventId: sanitizeText(msg.eventId, 48),
          playerId: sender.playerId,
          enemyIdx,
          dmg,
          crit: Boolean(msg.crit)
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'drop:spawn') {
      if (!msg.item || typeof msg.item !== 'object' || typeof msg.item.name !== 'string') return;
      const dropKeys = Object.keys(room.groundDrops);
      if (dropKeys.length >= 60) delete room.groundDrops[dropKeys[0]];
      const dropId = sanitizeText(msg.dropId, 40) || `dr_${crypto.randomBytes(4).toString('hex')}`;
      const drop = {
        dropId,
        ownerName: sender.name,
        x: clampNum(msg.x, 0, 6000, sender.x),
        y: clampNum(msg.y, 0, 3000, sender.y),
        zoneId: sanitizeText(msg.zoneId, 32) || sender.zoneId,
        item: msg.item
      };
      room.groundDrops[dropId] = drop;
      this.broadcast(roomId, { type: 'drop:spawned', eventId: sanitizeText(msg.eventId, 48), drop });
      return;
    }

    if (msg.type === 'drop:claim') {
      const dropId = sanitizeText(msg.dropId, 40);
      if (!room.groundDrops[dropId]) return; // Server-authoritative anti-dupe!
      delete room.groundDrops[dropId];
      this.broadcast(roomId, {
        type: 'drop:claimed',
        eventId: sanitizeText(msg.eventId, 48),
        dropId,
        playerId: sender.playerId
      });
      return;
    }

    if (msg.type === 'chat:send') {
      const now = Date.now();
      if (peer.lastChatAt && now - peer.lastChatAt < 450) return;
      peer.lastChatAt = now;
      const clean = sanitizeText(msg.text, 160);
      if (!clean) return;
      this.broadcast(roomId, {
        type: 'chat:broadcast',
        eventId: sanitizeText(msg.eventId, 48) || `chat_${now}`,
        playerId: sender.playerId,
        name: sender.name,
        text: clean,
        at: now
      });
      return;
    }

    // === SERVER-AUTHORITATIVE PLAYER-TO-PLAYER TRADING ===
    if (msg.type === 'trade:request') {
      const targetId = sanitizeText(msg.targetPlayerId, 48);
      if (!targetId || targetId === sender.playerId) return;
      const targetPlayer = room.players[targetId];
      const peers = this.socketsByRoom.get(roomId);
      const targetPeer = peers?.get(targetId);
      if (!targetPlayer || !targetPeer) {
        this.sendTo(peer, { type: 'error', code: 'TRADE_TARGET_MISSING', message: 'Player is no longer in the party.' });
        return;
      }
      const tradeId = `tr_${crypto.randomBytes(6).toString('hex')}`;
      const tr: TradeSessionState = {
        tradeId,
        roomId,
        aId: sender.playerId,
        bId: targetPlayer.playerId,
        aName: sender.name,
        bName: targetPlayer.name,
        aOffer: { gold: 0, items: [] },
        bOffer: { gold: 0, items: [] },
        aLocked: false,
        bLocked: false,
        aConfirmed: false,
        bConfirmed: false,
        status: 'pending'
      };
      this.trades.set(tradeId, tr);
      this.sendTo(targetPeer, { type: 'trade:incoming', trade: tr });
      this.sendTo(peer, { type: 'trade:state', trade: tr });
      return;
    }

    if (msg.type === 'trade:respond') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId || tr.bId !== sender.playerId || tr.status !== 'pending') return;
      if (!msg.accept) {
        this.cancelTrade(tr, `${sender.name} declined the trade.`);
        return;
      }
      tr.status = 'open';
      this.syncTradeToBoth(tr);
      return;
    }

    if (msg.type === 'trade:update') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId || tr.status !== 'open') return;
      if (tr.aId !== sender.playerId && tr.bId !== sender.playerId) return;
      const cleanOffer = sanitizeOffer(msg.offer);
      if (tr.aId === sender.playerId) tr.aOffer = cleanOffer;
      else tr.bOffer = cleanOffer;
      // Modifying an offer automatically unlocks both sides for safety!
      tr.aLocked = false;
      tr.bLocked = false;
      tr.aConfirmed = false;
      tr.bConfirmed = false;
      this.syncTradeToBoth(tr);
      return;
    }

    if (msg.type === 'trade:lock') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId || tr.status !== 'open') return;
      if (tr.aId === sender.playerId) {
        tr.aLocked = Boolean(msg.locked);
        if (!tr.aLocked) tr.aConfirmed = false;
      } else if (tr.bId === sender.playerId) {
        tr.bLocked = Boolean(msg.locked);
        if (!tr.bLocked) tr.bConfirmed = false;
      } else return;
      this.syncTradeToBoth(tr);
      return;
    }

    if (msg.type === 'trade:confirm') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId || tr.status !== 'open') return;
      if (!tr.aLocked || !tr.bLocked) return;
      if (tr.aId === sender.playerId) tr.aConfirmed = true;
      else if (tr.bId === sender.playerId) tr.bConfirmed = true;
      else return;

      if (tr.aConfirmed && tr.bConfirmed) {
        tr.status = 'completed';
        this.trades.delete(tr.tradeId); // Atomic one-time completion
        const peers = this.socketsByRoom.get(roomId);
        const peerA = peers?.get(tr.aId);
        const peerB = peers?.get(tr.bId);
        if (peerA) {
          this.sendTo(peerA, {
            type: 'trade:complete',
            tradeId: tr.tradeId,
            received: tr.bOffer,
            gave: tr.aOffer,
            partnerName: tr.bName
          });
        }
        if (peerB) {
          this.sendTo(peerB, {
            type: 'trade:complete',
            tradeId: tr.tradeId,
            received: tr.aOffer,
            gave: tr.bOffer,
            partnerName: tr.aName
          });
        }
      } else {
        this.syncTradeToBoth(tr);
      }
      return;
    }

    if (msg.type === 'trade:cancel') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId) return;
      if (tr.aId !== sender.playerId && tr.bId !== sender.playerId) return;
      this.cancelTrade(tr, `${sender.name} cancelled the trade.`);
    }
  }

  private joinRoomInternal(
    peer: PeerSocketLike,
    roomId: string,
    rawPlayer: Omit<PlayerPresence, 'role' | 'updatedAt'>,
    eventId: string
  ): void {
    const room = this.rooms.get(roomId);
    const peers = this.socketsByRoom.get(roomId);
    if (!room || !peers) return;

    const existingCount = Object.keys(room.players).length;
    if (existingCount >= this.maxPartySize && !room.players[peer.id]) {
      this.sendTo(peer, { type: 'error', code: 'ROOM_FULL', message: 'Party is full (4/4 Gleaners).' });
      return;
    }

    const cls = rawPlayer?.cls === 'ranger' || rawPlayer?.cls === 'mage' || rawPlayer?.cls === 'summoner' ? rawPlayer.cls : 'melee';
    const presence: PlayerPresence = {
      playerId: peer.id, // Always server-bound to connection ID
      name: sanitizeText(rawPlayer?.name, 24) || 'Gleaner',
      cls,
      race: sanitizeText(rawPlayer?.race, 20) || 'human',
      lvl: Math.floor(clampNum(rawPlayer?.lvl, 1, 100, 1)),
      prestige: Math.floor(clampNum(rawPlayer?.prestige, 0, 99999, 0)),
      rarityLuck: Math.floor(clampNum(rawPlayer?.rarityLuck, 0, 10000, 0)),
      appearance: rawPlayer?.appearance && typeof rawPlayer.appearance === 'object' ? rawPlayer.appearance : undefined,
      x: clampNum(rawPlayer?.x, 0, 6000, 120),
      y: clampNum(rawPlayer?.y, 0, 3000, 220),
      vx: 0,
      vy: 0,
      face: rawPlayer?.face === -1 ? -1 : 1,
      hp: clampNum(rawPlayer?.hp, 1, 1_000_000, 100),
      maxHp: clampNum(rawPlayer?.maxHp, 1, 1_000_000, 100),
      es: clampNum(rawPlayer?.es, 0, 1_000_000, 0),
      maxEs: clampNum(rawPlayer?.maxEs, 0, 1_000_000, 0),
      spectral: Boolean(rawPlayer?.spectral),
      zoneId: sanitizeText(rawPlayer?.zoneId, 32) || room.zoneId,
      roomId,
      role: existingCount === 0 ? 'leader' : 'member',
      updatedAt: Date.now()
    };

    room.players[peer.id] = presence;
    peers.set(peer.id, peer);
    peer.roomId = roomId;
    const meta = this.recomputeMeta(room);

    this.sendTo(peer, { type: 'room:init', snapshot: room });
    this.broadcast(
      roomId,
      {
        type: 'user:joined',
        eventId: sanitizeText(eventId, 48) || `join_${peer.id}_${Date.now()}`,
        player: presence,
        ...meta
      },
      peer.id
    );
  }

  public removePlayer(roomId: string, playerId: string, eventId = `leave_${playerId}_${Date.now()}`): void {
    const room = this.rooms.get(roomId);
    const peers = this.socketsByRoom.get(roomId);
    if (!room || !peers) return;

    // Cancel any active trades involving this player
    this.trades.forEach((tr) => {
      if (tr.roomId === roomId && (tr.aId === playerId || tr.bId === playerId)) {
        this.cancelTrade(tr, 'Partner left the party.');
      }
    });

    const p = peers.get(playerId);
    if (p) p.roomId = undefined;
    delete room.players[playerId];
    peers.delete(playerId);

    const meta = this.recomputeMeta(room);
    this.broadcast(roomId, { type: 'user:left', eventId, playerId, ...meta });

    if (meta.playerCount === 0) {
      this.rooms.delete(roomId);
      this.socketsByRoom.delete(roomId);
    }
  }

  private syncTradeToBoth(tr: TradeSessionState): void {
    const peers = this.socketsByRoom.get(tr.roomId);
    if (!peers) return;
    const a = peers.get(tr.aId);
    const b = peers.get(tr.bId);
    if (a) this.sendTo(a, { type: 'trade:state', trade: tr });
    if (b) this.sendTo(b, { type: 'trade:state', trade: tr });
  }

  private cancelTrade(tr: TradeSessionState, reason: string): void {
    tr.status = 'cancelled';
    this.trades.delete(tr.tradeId);
    const peers = this.socketsByRoom.get(tr.roomId);
    if (!peers) return;
    const a = peers.get(tr.aId);
    const b = peers.get(tr.bId);
    if (a) this.sendTo(a, { type: 'trade:cancelled', tradeId: tr.tradeId, reason });
    if (b) this.sendTo(b, { type: 'trade:cancelled', tradeId: tr.tradeId, reason });
  }

  private sendTo(peer: PeerSocketLike, msg: ServerNetMessage): void {
    try {
      peer.send(JSON.stringify(msg));
    } catch {
      /* ignore closed socket */
    }
  }

  private broadcast(roomId: string, msg: ServerNetMessage, excludeId?: string): void {
    const peers = this.socketsByRoom.get(roomId);
    if (!peers) return;
    const raw = JSON.stringify(msg);
    peers.forEach((p, id) => {
      if (id !== excludeId) {
        try {
          p.send(raw);
        } catch {
          /* ignore */
        }
      }
    });
  }
}
