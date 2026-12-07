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
import { APP_VERSION, COOP_PROTOCOL_VERSION, checkSemVerCompat } from '../version';

export interface PeerSocketLike {
  id: string;
  roomId?: string;
  lastChatAt?: number;
  send: (payload: string) => void;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PARTY_COLORS = ['#f2c14e', '#38bdf8', '#54d17a', '#f472b6'];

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
        createdAt: r.createdAt,
        protocolVersion: COOP_PROTOCOL_VERSION
      });
    });
    return out.sort((a, b) => b.createdAt - a.createdAt).slice(0, 40);
  }

  public handleMessage(peer: PeerSocketLike, msg: ClientNetMessage): void {
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

    if (msg.type === 'room:list') {
      this.sendTo(peer, {
        type: 'room:list_res',
        rooms: this.listPublicRooms(),
        protocolVersion: COOP_PROTOCOL_VERSION,
        appVersion: APP_VERSION
      });
      return;
    }

    if (msg.type === 'room:create') {
      const clientProto = typeof msg.protocolVersion === 'string' && msg.protocolVersion.trim() ? msg.protocolVersion.trim() : '0.9.0';
      const compat = checkSemVerCompat(clientProto, COOP_PROTOCOL_VERSION, 'Co-op protocol');
      if (!compat.compatible) {
        this.sendTo(peer, { type: 'error', code: 'PROTOCOL_MISMATCH', message: compat.message });
        return;
      }
      if (peer.roomId) this.removePlayer(peer.roomId, peer.id);
      const code = this.generateRoomCode();
      const safeName = sanitizeText(msg.roomName, 36) || `${sanitizeText(msg.player?.name, 20) || 'Gleaner'}'s Party`;
      const hostName = sanitizeText(msg.player?.name, 24) || 'Gleaner';
      const room: RoomStateSnapshot & { createdAt: number; hostName: string } = {
        roomId: code,
        name: safeName,
        isPublic: Boolean(msg.isPublic),
        seed: crypto.randomInt(1, 1_000_000_000),
        leaderId: peer.id,
        zoneId: sanitizeText(msg.zoneId, 40) || 'hub',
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
      const clientProto = typeof msg.protocolVersion === 'string' && msg.protocolVersion.trim() ? msg.protocolVersion.trim() : '0.9.0';
      const compat = checkSemVerCompat(clientProto, COOP_PROTOCOL_VERSION, 'Co-op protocol');
      if (!compat.compatible) {
        this.sendTo(peer, { type: 'error', code: 'PROTOCOL_MISMATCH', message: compat.message });
        return;
      }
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
      sender.aimAngle = clampNum(msg.aimAngle, -Math.PI * 2, Math.PI * 2, sender.face > 0 ? 0 : Math.PI);
      sender.onGround = msg.onGround !== false;
      sender.roll = clampNum(msg.roll, 0, 2, 0);
      sender.swing = clampNum(msg.swing, 0, 2, 0);
      sender.hp = clampNum(msg.hp, 0, 1_000_000, sender.hp);
      sender.maxHp = clampNum(msg.maxHp, 1, 1_000_000, sender.maxHp);
      sender.es = clampNum(msg.es, 0, 1_000_000, 0);
      sender.maxEs = clampNum(msg.maxEs, 0, 1_000_000, 0);
      sender.spectral = Boolean(msg.spectral);
      sender.downed = Boolean(msg.downed);
      if (Array.isArray(msg.minions)) {
        sender.minions = msg.minions.slice(0, 12).map((m) => ({
          id: sanitizeText(m?.id, 32) || 'm',
          archId: sanitizeText(m?.archId, 28) || 'skel_vanguard',
          x: clampNum(m?.x, -200, 6000, sender.x),
          y: clampNum(m?.y, -200, 3000, sender.y),
          face: (m?.face === -1 ? -1 : 1) as -1 | 1,
          hp: clampNum(m?.hp, 0, 1_000_000, 10),
          maxHp: clampNum(m?.maxHp, 1, 1_000_000, 10),
          seed: clampNum(m?.seed, 0, 1000, 0)
        }));
      } else {
        sender.minions = [];
      }
      sender.zoneId = sanitizeText(msg.zoneId, 48) || sender.zoneId;
      sender.lvl = Math.floor(clampNum(msg.lvl, 1, 100, sender.lvl));
      sender.prestige = Math.floor(clampNum(msg.prestige, 0, 99999, sender.prestige));
      sender.rarityLuck = Math.floor(clampNum(msg.rarityLuck, 0, 10000, sender.rarityLuck));
      sender.updatedAt = Date.now();
      if (sender.playerId === room.leaderId) {
        room.zoneId = sender.zoneId;
      }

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
          aimAngle: sender.aimAngle,
          onGround: sender.onGround,
          roll: sender.roll,
          swing: sender.swing,
          hp: sender.hp,
          maxHp: sender.maxHp,
          es: sender.es,
          maxEs: sender.maxEs,
          spectral: sender.spectral,
          downed: sender.downed,
          minions: sender.minions,
          zoneId: sender.zoneId,
          lvl: sender.lvl,
          prestige: sender.prestige,
          rarityLuck: sender.rarityLuck,
          serverAt: sender.updatedAt
        },
        sender.playerId
      );

      if (prevLvl !== sender.lvl || prevRarity !== sender.rarityLuck) {
        const meta = this.recomputeMeta(room);
        this.broadcast(roomId, { type: 'room:meta', ...meta, leaderId: room.leaderId });
      }
      return;
    }

    if (msg.type === 'combat:action' && msg.action && typeof msg.action === 'object') {
      const a = msg.action;
      const kind = a.kind === 'melee' || a.kind === 'shoot' || a.kind === 'skill' ? a.kind : 'melee';
      this.broadcast(
        roomId,
        {
          type: 'combat:action_broadcast',
          eventId: sanitizeText(msg.eventId, 48) || `act_${Date.now()}`,
          playerId: sender.playerId,
          action: {
            kind,
            zoneId: sanitizeText(a.zoneId, 48) || sender.zoneId,
            x: clampNum(a.x, -200, 6000, sender.x),
            y: clampNum(a.y, -200, 3000, sender.y),
            ang: clampNum(a.ang, -Math.PI * 2, Math.PI * 2, 0),
            color: sanitizeText(a.color, 24) || '#ffffff',
            weapon: sanitizeText(a.weapon, 32) || undefined,
            skillId: sanitizeText(a.skillId, 40) || undefined,
            reach: clampNum(a.reach, 8, 220, 24),
            twoHand: Boolean(a.twoHand),
            magic: Boolean(a.magic),
            wave: Boolean(a.wave),
            smallMagic: Boolean(a.smallMagic),
            sceptreMark: Boolean(a.sceptreMark),
            count: Math.floor(clampNum(a.count, 1, 12, 1)),
            spread: clampNum(a.spread, 0, 2, 0.14),
            spd: clampNum(a.spd, 60, 750, 320),
            aoe: clampNum(a.aoe, 0.35, 3.5, 1)
          }
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'combat:hit') {
      const dmg = clampNum(msg.dmg, 0, 1_000_000_000, 0);
      const enemyId = sanitizeText(msg.enemyId, 40);
      if (!enemyId || dmg <= 0) return;
      this.broadcast(
        roomId,
        {
          type: 'combat:hit_broadcast',
          eventId: sanitizeText(msg.eventId, 48) || `hit_${Date.now()}`,
          playerId: sender.playerId,
          zoneId: sanitizeText(msg.zoneId, 48) || sender.zoneId,
          enemyId,
          dmg,
          crit: Boolean(msg.crit),
          color: sanitizeText(msg.color, 24) || undefined,
          status: sanitizeText(msg.status, 24) || undefined
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'enemies:sync' && Array.isArray(msg.enemies)) {
      const safeEnemies = msg.enemies.slice(0, 36).map((e) => ({
        id: sanitizeText(e?.id, 32),
        t: sanitizeText(e?.t, 32) || 'slime',
        name: sanitizeText(e?.name, 48) || 'Foe',
        rar: Math.floor(clampNum(e?.rar, 0, 4, 0)),
        x: clampNum(e?.x, -200, 6000, 120),
        y: clampNum(e?.y, -200, 3000, 220),
        vx: clampNum(e?.vx, -1000, 1000, 0),
        vy: clampNum(e?.vy, -1000, 1000, 0),
        w: clampNum(e?.w, 8, 120, 16),
        h: clampNum(e?.h, 8, 140, 20),
        hp: clampNum(e?.hp, 0, 1e12, 1),
        max: clampNum(e?.max, 1, 1e12, 1),
        face: (e?.face === -1 ? -1 : 1) as -1 | 1,
        col: sanitizeText(e?.col, 24) || undefined,
        elem: sanitizeText(e?.elem, 20) || undefined,
        boss: Boolean(e?.boss),
        bossId: sanitizeText(e?.bossId, 40) || undefined,
        affixes: Array.isArray(e?.affixes) ? e.affixes.slice(0, 6).map((x) => sanitizeText(x, 24)) : undefined,
        mods: Array.isArray(e?.mods) ? e.mods.slice(0, 6).map((x) => sanitizeText(x, 32)) : undefined,
        st: Array.isArray(e?.st) ? e.st.slice(0, 6).map((x) => sanitizeText(x, 16)) : undefined,
        spiritShield: Boolean(e?.spiritShield),
        phaseInvuln: Boolean(e?.phaseInvuln)
      })).filter((e) => e.id);
      this.broadcast(
        roomId,
        {
          type: 'enemies:sync_broadcast',
          hostId: sender.playerId,
          zoneId: sanitizeText(msg.zoneId, 48) || sender.zoneId,
          kills: Math.floor(clampNum(msg.kills, 0, 9999, 0)),
          need: Math.floor(clampNum(msg.need, 1, 9999, 1)),
          door: Boolean(msg.door),
          roomCleared: Boolean(msg.roomCleared),
          enemies: safeEnemies,
          serverAt: Date.now()
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'enemies:request') {
      this.broadcast(
        roomId,
        {
          type: 'enemies:request_broadcast',
          requesterId: sender.playerId,
          zoneId: sanitizeText(msg.zoneId, 48) || sender.zoneId
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'enemy:attack' && msg.attack && typeof msg.attack === 'object') {
      const atk = msg.attack;
      this.broadcast(
        roomId,
        {
          type: 'enemy:attack_broadcast',
          eventId: sanitizeText(msg.eventId, 48) || `eatk_${Date.now()}`,
          hostId: sender.playerId,
          attack: {
            zoneId: sanitizeText(atk.zoneId, 48) || sender.zoneId,
            kind: atk.kind === 'hazard' ? 'hazard' : 'shot',
            x: clampNum(atk.x, -200, 6000, 120),
            y: clampNum(atk.y, -200, 3000, 220),
            vx: clampNum(atk.vx, -900, 900, 0),
            vy: clampNum(atk.vy, -900, 900, 0),
            dmg: clampNum(atk.dmg, 1, 10_000_000, 10),
            col: sanitizeText(atk.col, 24) || '#ff6b7a',
            elem: sanitizeText(atk.elem, 20) || 'phys',
            elemRatio: clampNum(atk.elemRatio, 0, 1, 0),
            t: clampNum(atk.t, 0.1, 4, 0.8)
          }
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'enemy:killed' && msg.kill && typeof msg.kill === 'object') {
      const kl = msg.kill;
      const eid = sanitizeText(kl.enemyId, 40);
      if (!eid) return;
      this.broadcast(
        roomId,
        {
          type: 'enemy:killed_broadcast',
          eventId: sanitizeText(msg.eventId, 48) || `ek_${eid}`,
          hostId: sender.playerId,
          kill: {
            zoneId: sanitizeText(kl.zoneId, 48) || sender.zoneId,
            enemyId: eid,
            x: clampNum(kl.x, -200, 6000, 120),
            y: clampNum(kl.y, -200, 3000, 220),
            boss: Boolean(kl.boss),
            rarity: Math.floor(clampNum(kl.rarity, 0, 4, 0)),
            col: sanitizeText(kl.col, 24) || '#c9cde0',
            elem: sanitizeText(kl.elem, 20) || 'phys',
            gold: Math.floor(clampNum(kl.gold, 0, 5_000_000, 0)),
            xp: Math.floor(clampNum(kl.xp, 0, 50_000_000, 0)),
            kills: Math.floor(clampNum(kl.kills, 0, 9999, 0)),
            need: Math.floor(clampNum(kl.need, 1, 9999, 1)),
            door: Boolean(kl.door)
          }
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'coop:revive') {
      const targetId = sanitizeText(msg.targetPlayerId, 48);
      if (!targetId || !room.players[targetId]) return;
      room.players[targetId].downed = false;
      this.broadcast(roomId, {
        type: 'coop:revived',
        eventId: sanitizeText(msg.eventId, 48) || `rev_${targetId}_${Date.now()}`,
        targetPlayerId: targetId,
        reviverId: sender.playerId,
        reviverName: sender.name
      });
      return;
    }

    if (msg.type === 'coop:party_wipe') {
      const z = sanitizeText(msg.zoneId, 48) || sender.zoneId;
      Object.values(room.players).forEach((pl) => {
        if (pl.zoneId === z) pl.downed = false;
      });
      this.broadcast(roomId, {
        type: 'coop:party_wipe_broadcast',
        eventId: sanitizeText(msg.eventId, 48) || `wipe_${Date.now()}`,
        zoneId: z,
        triggeredBy: sender.playerId
      });
      return;
    }

    if (msg.type === 'coop:progress' && msg.progress && typeof msg.progress === 'object') {
      const pr = msg.progress;
      this.broadcast(
        roomId,
        {
          type: 'coop:progress_broadcast',
          eventId: sanitizeText(msg.eventId, 48) || `prog_${Date.now()}`,
          playerId: sender.playerId,
          progress: {
            deep: Math.floor(clampNum(pr.deep, 1, 999, 1)),
            region: sanitizeText(pr.region, 32) || 'sunken',
            storyAct: Math.floor(clampNum(pr.storyAct, 1, 10, 1)),
            best: Math.floor(clampNum(pr.best, 0, 999, 0)),
            overflowUnlocked: Boolean(pr.overflowUnlocked),
            bossKilled: sanitizeText(pr.bossKilled, 40) || undefined
          }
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

    const cls =
      rawPlayer?.cls === 'ranger' ||
      rawPlayer?.cls === 'mage' ||
      rawPlayer?.cls === 'summoner' ||
      rawPlayer?.cls === 'thief'
        ? rawPlayer.cls
        : 'melee';
    const usedColors = new Set(Object.values(room.players).map((p) => p.partyColor).filter(Boolean));
    const partyColor = PARTY_COLORS.find((c) => !usedColors.has(c)) || PARTY_COLORS[existingCount % PARTY_COLORS.length];
    const presence: PlayerPresence = {
      playerId: peer.id, // Always server-bound to connection ID
      name: sanitizeText(rawPlayer?.name, 24) || 'Gleaner',
      cls,
      race: sanitizeText(rawPlayer?.race, 20) || 'human',
      lvl: Math.floor(clampNum(rawPlayer?.lvl, 1, 100, 1)),
      prestige: Math.floor(clampNum(rawPlayer?.prestige, 0, 99999, 0)),
      rarityLuck: Math.floor(clampNum(rawPlayer?.rarityLuck, 0, 10000, 0)),
      partyColor,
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
      downed: false,
      minions: [],
      zoneId: sanitizeText(rawPlayer?.zoneId, 32) || room.zoneId,
      roomId,
      role: existingCount === 0 ? 'leader' : 'member',
      updatedAt: Date.now()
    };

    room.players[peer.id] = presence;
    peers.set(peer.id, peer);
    peer.roomId = roomId;
    if (!room.leaderId || !room.players[room.leaderId]) {
      room.leaderId = peer.id;
      presence.role = 'leader';
    }
    const meta = this.recomputeMeta(room);

    this.sendTo(peer, {
      type: 'room:init',
      snapshot: room,
      localPlayerId: peer.id,
      protocolVersion: COOP_PROTOCOL_VERSION,
      appVersion: APP_VERSION
    });
    this.broadcast(
      roomId,
      {
        type: 'user:joined',
        eventId: sanitizeText(eventId, 48) || `join_${peer.id}_${Date.now()}`,
        player: presence,
        ...meta,
        leaderId: room.leaderId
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

    // Promote a new party leader seamlessly if the current leader left
    if (room.leaderId === playerId) {
      const nextIds = Object.keys(room.players);
      room.leaderId = nextIds[0] || '';
      if (room.leaderId && room.players[room.leaderId]) {
        room.players[room.leaderId].role = 'leader';
        room.hostName = room.players[room.leaderId].name;
      }
    }

    const meta = this.recomputeMeta(room);
    this.broadcast(roomId, { type: 'user:left', eventId, playerId, ...meta, leaderId: room.leaderId });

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
