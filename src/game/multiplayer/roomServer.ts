/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from 'crypto';
import type {
  ClientNetMessage,
  NetEnemyDelta,
  NetEnemyState,
  NetMinionDelta,
  NetMinionState,
  PlayerPresence,
  RoomStateSnapshot,
  RoomSummary,
  ServerNetMessage,
  SharedAstrolabePortal,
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

interface CachedZoneEnemies {
  hostId: string;
  seq: number;
  kills: number;
  need: number;
  door: boolean;
  roomCleared: boolean;
  enemies: Map<string, NetEnemyState>;
}

export class AuthoritativePartyHub {
  private rooms = new Map<string, RoomStateSnapshot & { createdAt: number; hostName: string }>();
  private socketsByRoom = new Map<string, Map<string, PeerSocketLike>>();
  private trades = new Map<string, TradeSessionState>();
  private seenEventsByRoom = new Map<string, Set<string>>();
  private killedByRoom = new Map<string, Set<string>>();
  private zoneEnemiesByRoom = new Map<string, Map<string, CachedZoneEnemies>>();
  private peerSyncedEnemyZone = new Map<string, string>();
  private playerDeltaSeq = new Map<string, number>();
  private readonly maxPartySize = 4;

  private isDuplicateRoomEvent(roomId: string, eventId: string | undefined): boolean {
    if (!eventId) return false;
    let set = this.seenEventsByRoom.get(roomId);
    if (!set) {
      set = new Set<string>();
      this.seenEventsByRoom.set(roomId, set);
    }
    if (set.has(eventId)) return true;
    set.add(eventId);
    if (set.size > 1000) {
      const first = set.values().next().value;
      if (first) set.delete(first);
    }
    return false;
  }

  private markEnemyKilledOnce(roomId: string, zoneId: string, enemyId: string): boolean {
    const key = `${zoneId}:${enemyId}`;
    let set = this.killedByRoom.get(roomId);
    if (!set) {
      set = new Set<string>();
      this.killedByRoom.set(roomId, set);
    }
    if (set.has(key)) return false;
    set.add(key);
    if (set.size > 600) {
      const first = set.values().next().value;
      if (first) set.delete(first);
    }
    return true;
  }

  private getOrCreateZoneCache(roomId: string, zoneId: string, hostId: string): CachedZoneEnemies {
    let byZone = this.zoneEnemiesByRoom.get(roomId);
    if (!byZone) {
      byZone = new Map<string, CachedZoneEnemies>();
      this.zoneEnemiesByRoom.set(roomId, byZone);
    }
    let cache = byZone.get(zoneId);
    if (!cache) {
      cache = {
        hostId,
        seq: 0,
        kills: 0,
        need: 12,
        door: false,
        roomCleared: false,
        enemies: new Map<string, NetEnemyState>()
      };
      byZone.set(zoneId, cache);
    }
    return cache;
  }

  private sendFullCachedZoneEnemies(peer: PeerSocketLike, roomId: string, zoneId: string): boolean {
    const cache = this.zoneEnemiesByRoom.get(roomId)?.get(zoneId);
    if (!cache) return false;
    this.sendTo(peer, {
      type: 'enemies:sync_broadcast',
      hostId: cache.hostId,
      zoneId,
      seq: cache.seq,
      full: true,
      kills: cache.kills,
      need: cache.need,
      door: cache.door,
      roomCleared: cache.roomCleared,
      enemies: Array.from(cache.enemies.values()),
      serverAt: Date.now()
    });
    this.peerSyncedEnemyZone.set(peer.id, zoneId);
    return true;
  }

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
        zoneId: sanitizeText(msg.zoneId, 64) || 'hub',
        areaLvl: Math.floor(clampNum(msg.areaLvl, 1, 120, 1)),
        prestigeLvl: Math.floor(clampNum(msg.player?.prestige, 0, 9999, 0)),
        players: {},
        groundDrops: {},
        astrolabePortals: {},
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
      const prevZone = sender.zoneId;
      const sameZoneDelta: Extract<ServerNetMessage, { type: 'player:delta' }> = {
        type: 'player:delta',
        playerId: sender.playerId
      };
      const crossZoneDelta: Extract<ServerNetMessage, { type: 'player:delta' }> = {
        type: 'player:delta',
        playerId: sender.playerId
      };
      let hasSameZoneChange = false;
      let hasCrossZoneChange = false;

      if (msg.x !== undefined) {
        const nx = Math.round(clampNum(msg.x, -200, 6000, sender.x));
        if (nx !== sender.x) {
          sender.x = nx;
          sameZoneDelta.x = nx;
          hasSameZoneChange = true;
        }
      }
      if (msg.y !== undefined) {
        const ny = Math.round(clampNum(msg.y, -200, 3000, sender.y));
        if (ny !== sender.y) {
          sender.y = ny;
          sameZoneDelta.y = ny;
          hasSameZoneChange = true;
        }
      }
      if (msg.vx !== undefined) {
        const nvx = Math.round(clampNum(msg.vx, -1200, 1200, 0));
        if (nvx !== sender.vx) {
          sender.vx = nvx;
          sameZoneDelta.vx = nvx;
          hasSameZoneChange = true;
        }
      }
      if (msg.vy !== undefined) {
        const nvy = Math.round(clampNum(msg.vy, -1200, 1200, 0));
        if (nvy !== sender.vy) {
          sender.vy = nvy;
          sameZoneDelta.vy = nvy;
          hasSameZoneChange = true;
        }
      }
      if (msg.face !== undefined) {
        const nf: -1 | 1 = msg.face === -1 ? -1 : 1;
        if (nf !== sender.face) {
          sender.face = nf;
          sameZoneDelta.face = nf;
          hasSameZoneChange = true;
        }
      }
      if (msg.aimAngle !== undefined) {
        const na = Math.round(clampNum(msg.aimAngle, -Math.PI * 2, Math.PI * 2, sender.face > 0 ? 0 : Math.PI) * 100) / 100;
        if (na !== sender.aimAngle) {
          sender.aimAngle = na;
          sameZoneDelta.aimAngle = na;
          hasSameZoneChange = true;
        }
      }
      if (msg.onGround !== undefined) {
        const nog = msg.onGround !== false;
        if (nog !== sender.onGround) {
          sender.onGround = nog;
          sameZoneDelta.onGround = nog;
          hasSameZoneChange = true;
        }
      }
      if (msg.roll !== undefined) {
        const nr = Math.round(clampNum(msg.roll, 0, 2, 0) * 100) / 100;
        if (nr !== (sender.roll || 0)) {
          sender.roll = nr;
          sameZoneDelta.roll = nr;
          hasSameZoneChange = true;
        }
      }
      if (msg.swing !== undefined) {
        const ns = Math.round(clampNum(msg.swing, 0, 2, 0) * 100) / 100;
        if (ns !== (sender.swing || 0)) {
          sender.swing = ns;
          sameZoneDelta.swing = ns;
          hasSameZoneChange = true;
        }
      }
      if (msg.hp !== undefined) {
        const nhp = Math.round(clampNum(msg.hp, 0, 1_000_000, sender.hp));
        if (nhp !== sender.hp) {
          sender.hp = nhp;
          sameZoneDelta.hp = nhp;
          crossZoneDelta.hp = nhp;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.maxHp !== undefined) {
        const nmax = Math.round(clampNum(msg.maxHp, 1, 1_000_000, sender.maxHp));
        if (nmax !== sender.maxHp) {
          sender.maxHp = nmax;
          sameZoneDelta.maxHp = nmax;
          crossZoneDelta.maxHp = nmax;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.es !== undefined) {
        const nes = Math.round(clampNum(msg.es, 0, 1_000_000, 0));
        if (nes !== (sender.es || 0)) {
          sender.es = nes;
          sameZoneDelta.es = nes;
          hasSameZoneChange = true;
        }
      }
      if (msg.maxEs !== undefined) {
        const nmes = Math.round(clampNum(msg.maxEs, 0, 1_000_000, 0));
        if (nmes !== (sender.maxEs || 0)) {
          sender.maxEs = nmes;
          sameZoneDelta.maxEs = nmes;
          hasSameZoneChange = true;
        }
      }
      if (msg.spectral !== undefined) {
        const nsp = Boolean(msg.spectral);
        if (nsp !== Boolean(sender.spectral)) {
          sender.spectral = nsp;
          sameZoneDelta.spectral = nsp;
          crossZoneDelta.spectral = nsp;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.downed !== undefined) {
        const ndn = Boolean(msg.downed);
        if (ndn !== Boolean(sender.downed)) {
          sender.downed = ndn;
          sameZoneDelta.downed = ndn;
          crossZoneDelta.downed = ndn;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (Array.isArray(msg.activeAuras)) {
        const cleanAuras = Array.from(
          new Set(msg.activeAuras.slice(0, 16).map((a) => sanitizeText(a, 32)).filter(Boolean))
        ).sort();
        const prevKey = (sender.activeAuras || []).join(',');
        const nextKey = cleanAuras.join(',');
        if (nextKey !== prevKey) {
          sender.activeAuras = cleanAuras;
          sameZoneDelta.activeAuras = cleanAuras;
          crossZoneDelta.activeAuras = cleanAuras;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.auraEffPct !== undefined) {
        const nae = Math.round(clampNum(msg.auraEffPct, 0, 500, 0));
        if (nae !== (sender.auraEffPct || 0)) {
          sender.auraEffPct = nae;
          sameZoneDelta.auraEffPct = nae;
          crossZoneDelta.auraEffPct = nae;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }

      // Sparse minion updates: full spawn list, per-minion position/hp deltas, or removals
      if (Array.isArray(msg.minions)) {
        const cleanMinions: NetMinionState[] = msg.minions.slice(0, 12).map((m) => ({
          id: sanitizeText(m?.id, 32) || 'm',
          archId: sanitizeText(m?.archId, 28) || 'skel_vanguard',
          x: Math.round(clampNum(m?.x, -200, 6000, sender.x)),
          y: Math.round(clampNum(m?.y, -200, 3000, sender.y)),
          face: (m?.face === -1 ? -1 : 1) as -1 | 1,
          hp: Math.round(clampNum(m?.hp, 0, 1_000_000, 10)),
          maxHp: Math.round(clampNum(m?.maxHp, 1, 1_000_000, 10)),
          seed: clampNum(m?.seed, 0, 1000, 0)
        }));
        // If minionDeltas or minionsRemoved also exist, treat msg.minions as spawned additions; otherwise full replace
        if (Array.isArray(msg.minionDeltas) || Array.isArray(msg.minionsRemoved)) {
          const cur = Array.isArray(sender.minions) ? [...sender.minions] : [];
          cleanMinions.forEach((cm) => {
            const idx = cur.findIndex((em) => em.id === cm.id);
            if (idx >= 0) cur[idx] = cm;
            else if (cur.length < 12) cur.push(cm);
          });
          sender.minions = cur;
        } else {
          sender.minions = cleanMinions;
        }
        sameZoneDelta.minions = cleanMinions;
        hasSameZoneChange = true;
      }
      if (Array.isArray(msg.minionDeltas) && msg.minionDeltas.length > 0) {
        const cur = Array.isArray(sender.minions) ? sender.minions : [];
        const safeDeltas: NetMinionDelta[] = [];
        for (const md of msg.minionDeltas.slice(0, 12)) {
          const id = sanitizeText(md?.id, 32);
          if (!id) continue;
          const existing = cur.find((m) => m.id === id);
          const outD: NetMinionDelta = { id };
          let anyField = false;
          if (md.x !== undefined) {
            outD.x = Math.round(clampNum(md.x, -200, 6000, existing?.x ?? sender.x));
            if (existing) existing.x = outD.x;
            anyField = true;
          }
          if (md.y !== undefined) {
            outD.y = Math.round(clampNum(md.y, -200, 3000, existing?.y ?? sender.y));
            if (existing) existing.y = outD.y;
            anyField = true;
          }
          if (md.face !== undefined) {
            outD.face = (md.face === -1 ? -1 : 1) as -1 | 1;
            if (existing) existing.face = outD.face;
            anyField = true;
          }
          if (md.hp !== undefined) {
            outD.hp = Math.round(clampNum(md.hp, 0, 1_000_000, existing?.hp ?? 10));
            if (existing) existing.hp = outD.hp;
            anyField = true;
          }
          if (md.maxHp !== undefined) {
            outD.maxHp = Math.round(clampNum(md.maxHp, 1, 1_000_000, existing?.maxHp ?? 10));
            if (existing) existing.maxHp = outD.maxHp;
            anyField = true;
          }
          if (anyField) safeDeltas.push(outD);
        }
        if (safeDeltas.length > 0) {
          sameZoneDelta.minionDeltas = safeDeltas;
          hasSameZoneChange = true;
        }
      }
      if (Array.isArray(msg.minionsRemoved) && msg.minionsRemoved.length > 0) {
        const remSet = new Set(msg.minionsRemoved.slice(0, 16).map((s) => sanitizeText(s, 32)).filter(Boolean));
        if (remSet.size > 0) {
          sender.minions = (sender.minions || []).filter((m) => !remSet.has(m.id));
          sameZoneDelta.minionsRemoved = Array.from(remSet);
          hasSameZoneChange = true;
        }
      }

      if (msg.zoneId !== undefined) {
        const nz = sanitizeText(msg.zoneId, 64) || sender.zoneId;
        if (nz !== sender.zoneId) {
          sender.zoneId = nz;
          sameZoneDelta.zoneId = nz;
          crossZoneDelta.zoneId = nz;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.lvl !== undefined) {
        const nlvl = Math.floor(clampNum(msg.lvl, 1, 100, sender.lvl));
        if (nlvl !== sender.lvl) {
          sender.lvl = nlvl;
          sameZoneDelta.lvl = nlvl;
          crossZoneDelta.lvl = nlvl;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.prestige !== undefined) {
        const npr = Math.floor(clampNum(msg.prestige, 0, 99999, sender.prestige));
        if (npr !== sender.prestige) {
          sender.prestige = npr;
          sameZoneDelta.prestige = npr;
          crossZoneDelta.prestige = npr;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.rarityLuck !== undefined) {
        const nrl = Math.floor(clampNum(msg.rarityLuck, 0, 10000, sender.rarityLuck));
        if (nrl !== sender.rarityLuck) {
          sender.rarityLuck = nrl;
          sameZoneDelta.rarityLuck = nrl;
          crossZoneDelta.rarityLuck = nrl;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }

      const zoneChanged = prevZone !== sender.zoneId;
      sender.updatedAt = Date.now();
      if (sender.playerId === room.leaderId) {
        room.zoneId = sender.zoneId;
      }

      const nextPSeq = (this.playerDeltaSeq.get(sender.playerId) || 0) + 1;
      this.playerDeltaSeq.set(sender.playerId, nextPSeq);
      sameZoneDelta.seq = nextPSeq;
      crossZoneDelta.seq = nextPSeq;

      const peers = this.socketsByRoom.get(roomId);
      if (peers && (hasSameZoneChange || hasCrossZoneChange || zoneChanged)) {
        if (zoneChanged) {
          this.peerSyncedEnemyZone.delete(sender.playerId);
          // Entering a zone: give peers in destination zone a full dynamic state snapshot of sender,
          // and hydrate sender with cached dynamic state of peers already in that zone!
          const fullEnterDelta: Extract<ServerNetMessage, { type: 'player:delta' }> = {
            type: 'player:delta',
            playerId: sender.playerId,
            seq: nextPSeq,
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
            activeAuras: sender.activeAuras || [],
            auraEffPct: sender.auraEffPct || 0,
            minions: sender.minions || [],
            zoneId: sender.zoneId,
            lvl: sender.lvl,
            prestige: sender.prestige,
            rarityLuck: sender.rarityLuck
          };
          const fullEnterRaw = JSON.stringify(fullEnterDelta);
          const crossRaw = JSON.stringify(crossZoneDelta);
          let hasPeerInDestZone = false;
          peers.forEach((p, id) => {
            if (id === sender.playerId) return;
            const other = room.players[id];
            if (!other) return;
            if (other.zoneId === sender.zoneId) {
              hasPeerInDestZone = true;
              try {
                p.send(fullEnterRaw);
              } catch {
                /* ignore */
              }
              // Hydrate the entering player with this peer's cached position, auras & summons in the destination zone
              this.sendTo(peer, {
                type: 'player:delta',
                playerId: other.playerId,
                seq: this.playerDeltaSeq.get(other.playerId) || 1,
                x: other.x,
                y: other.y,
                vx: other.vx,
                vy: other.vy,
                face: other.face,
                aimAngle: other.aimAngle,
                onGround: other.onGround,
                roll: other.roll,
                swing: other.swing,
                hp: other.hp,
                maxHp: other.maxHp,
                es: other.es,
                maxEs: other.maxEs,
                spectral: other.spectral,
                downed: other.downed,
                activeAuras: other.activeAuras || [],
                auraEffPct: other.auraEffPct || 0,
                minions: other.minions || [],
                zoneId: other.zoneId
              });
            } else {
              try {
                p.send(crossRaw);
              } catch {
                /* ignore */
              }
            }
          });
          // Send complete initial enemy snapshot (with full static metadata) BEFORE any delta updates begin
          if (hasPeerInDestZone && sender.zoneId !== 'hub' && sender.zoneId !== 'endgame_hub') {
            if (!this.sendFullCachedZoneEnemies(peer, roomId, sender.zoneId)) {
              this.broadcastZone(
                roomId,
                sender.zoneId,
                { type: 'enemies:request_broadcast', requesterId: sender.playerId, zoneId: sender.zoneId },
                sender.playerId
              );
            }
          }
          // Prune ground drops & stale enemy cache if nobody remains in the zone sender just left (including hub!)
          this.pruneEmptyZoneState(roomId, prevZone);
        } else {
          const sameRaw = hasSameZoneChange ? JSON.stringify(sameZoneDelta) : '';
          const crossRaw = hasCrossZoneChange ? JSON.stringify(crossZoneDelta) : '';
          peers.forEach((p, id) => {
            if (id === sender.playerId) return;
            const other = room.players[id];
            if (!other) return;
            const raw = other.zoneId === sender.zoneId ? sameRaw : crossRaw;
            if (raw) {
              try {
                p.send(raw);
              } catch {
                /* ignore */
              }
            }
          });
        }
      }

      if (prevLvl !== sender.lvl || prevRarity !== sender.rarityLuck) {
        const meta = this.recomputeMeta(room);
        this.broadcast(roomId, { type: 'room:meta', ...meta, leaderId: room.leaderId });
      }
      return;
    }

    if (msg.type === 'combat:action' && msg.action && typeof msg.action === 'object') {
      const evId = sanitizeText(msg.eventId, 48) || `act_${Date.now()}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const a = msg.action;
      const kind = a.kind === 'melee' || a.kind === 'shoot' || a.kind === 'skill' ? a.kind : 'melee';
      const targetZone = sanitizeText(a.zoneId, 64) || sender.zoneId;
      this.broadcastZone(
        roomId,
        targetZone,
        {
          type: 'combat:action_broadcast',
          eventId: evId,
          playerId: sender.playerId,
          action: {
            kind,
            zoneId: targetZone,
            x: Math.round(clampNum(a.x, -200, 6000, sender.x)),
            y: Math.round(clampNum(a.y, -200, 3000, sender.y)),
            ang: Math.round(clampNum(a.ang, -Math.PI * 2, Math.PI * 2, 0) * 100) / 100,
            color: sanitizeText(a.color, 24) || '#ffffff',
            weapon: sanitizeText(a.weapon, 32) || undefined,
            skillId: sanitizeText(a.skillId, 40) || undefined,
            reach: a.reach !== undefined ? Math.round(clampNum(a.reach, 8, 220, 24)) : undefined,
            twoHand: a.twoHand ? true : undefined,
            magic: a.magic ? true : undefined,
            wave: a.wave ? true : undefined,
            smallMagic: a.smallMagic ? true : undefined,
            sceptreMark: a.sceptreMark ? true : undefined,
            count: a.count && a.count > 1 ? Math.floor(clampNum(a.count, 1, 12, 1)) : undefined,
            spread: a.spread !== undefined ? Math.round(clampNum(a.spread, 0, 2, 0.14) * 100) / 100 : undefined,
            spd: a.spd !== undefined ? Math.round(clampNum(a.spd, 60, 750, 320)) : undefined,
            aoe: a.aoe !== undefined && a.aoe !== 1 ? Math.round(clampNum(a.aoe, 0.35, 3.5, 1) * 100) / 100 : undefined
          }
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'combat:hit') {
      const evId = sanitizeText(msg.eventId, 48) || `hit_${Date.now()}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const dmg = Math.max(1, Math.round(clampNum(msg.dmg, 0, 1_000_000_000, 0)));
      const enemyId = sanitizeText(msg.enemyId, 40);
      if (!enemyId || !msg.dmg || msg.dmg <= 0) return;
      const targetZone = sanitizeText(msg.zoneId, 64) || sender.zoneId;
      // Ignore hits targeting already-confirmed dead enemies
      if (this.killedByRoom.get(roomId)?.has(`${targetZone}:${enemyId}`)) return;
      this.broadcastZone(
        roomId,
        targetZone,
        {
          type: 'combat:hit_broadcast',
          eventId: evId,
          playerId: sender.playerId,
          zoneId: targetZone,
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

    if (msg.type === 'enemies:sync') {
      const targetZone = sanitizeText(msg.zoneId, 64) || sender.zoneId;
      const cache = this.getOrCreateZoneCache(roomId, targetZone, sender.playerId);
      cache.hostId = sender.playerId;
      const killedSet = this.killedByRoom.get(roomId);

      const sanitizeFullEnemy = (e: any): NetEnemyState => ({
        id: sanitizeText(e?.id, 32),
        t: sanitizeText(e?.t, 32) || 'slime',
        name: sanitizeText(e?.name, 48) || 'Foe',
        rar: Math.floor(clampNum(e?.rar, 0, 4, 0)),
        x: Math.round(clampNum(e?.x, -200, 6000, 120)),
        y: Math.round(clampNum(e?.y, -200, 3000, 220)),
        vx: Math.round(clampNum(e?.vx, -1000, 1000, 0)),
        vy: Math.round(clampNum(e?.vy, -1000, 1000, 0)),
        w: Math.round(clampNum(e?.w, 8, 120, 16)),
        h: Math.round(clampNum(e?.h, 8, 140, 20)),
        hp: Math.round(clampNum(e?.hp, 0, 1e12, 1)),
        max: Math.round(clampNum(e?.max, 1, 1e12, 1)),
        face: (e?.face === -1 ? -1 : 1) as -1 | 1,
        col: sanitizeText(e?.col, 24) || undefined,
        elem: sanitizeText(e?.elem, 20) || undefined,
        boss: e?.boss ? true : undefined,
        bossId: sanitizeText(e?.bossId, 40) || undefined,
        sprite: sanitizeText(e?.sprite, 40) || undefined,
        defId: sanitizeText(e?.defId, 40) || undefined,
        role: sanitizeText(e?.role, 24) || undefined,
        projColor: sanitizeText(e?.projColor, 24) || undefined,
        pinnacleId: sanitizeText(e?.pinnacleId, 40) || undefined,
        secretId: sanitizeText(e?.secretId, 40) || undefined,
        essenceBossId: sanitizeText(e?.essenceBossId, 40) || undefined,
        affixes: Array.isArray(e?.affixes) && e.affixes.length ? e.affixes.slice(0, 6).map((x: any) => sanitizeText(x, 24)) : undefined,
        mods: Array.isArray(e?.mods) && e.mods.length ? e.mods.slice(0, 6).map((x: any) => sanitizeText(x, 32)) : undefined,
        st: Array.isArray(e?.st) && e.st.length ? e.st.slice(0, 6).map((x: any) => sanitizeText(x, 16)) : undefined,
        spiritShield: e?.spiritShield ? true : undefined,
        phaseInvuln: e?.phaseInvuln ? true : undefined
      });

      const outMsg: Extract<ServerNetMessage, { type: 'enemies:sync_broadcast' }> = {
        type: 'enemies:sync_broadcast',
        hostId: sender.playerId,
        zoneId: targetZone
      };
      let hasPayload = false;

      if (msg.kills !== undefined) {
        const kVal = Math.floor(clampNum(msg.kills, 0, 9999, 0));
        cache.kills = Math.max(cache.kills, kVal);
        outMsg.kills = cache.kills;
        hasPayload = true;
      }
      if (msg.need !== undefined) {
        cache.need = Math.floor(clampNum(msg.need, 1, 9999, 1));
        outMsg.need = cache.need;
        hasPayload = true;
      }
      if (msg.door !== undefined) {
        cache.door = Boolean(msg.door);
        outMsg.door = cache.door;
        hasPayload = true;
      }
      if (msg.roomCleared !== undefined) {
        cache.roomCleared = Boolean(msg.roomCleared);
        outMsg.roomCleared = cache.roomCleared;
        hasPayload = true;
      }

      if (msg.full || Array.isArray(msg.enemies)) {
        const safeList = (msg.enemies || [])
          .slice(0, 36)
          .map(sanitizeFullEnemy)
          .filter((e) => e.id && e.hp > 0 && !(killedSet && killedSet.has(`${targetZone}:${e.id}`)));
        cache.enemies.clear();
        safeList.forEach((e) => cache.enemies.set(e.id, e));
        outMsg.full = true;
        outMsg.enemies = safeList;
        hasPayload = true;
      } else {
        if (Array.isArray(msg.spawned) && msg.spawned.length > 0) {
          const sp = msg.spawned
            .slice(0, 36)
            .map(sanitizeFullEnemy)
            .filter((e) => e.id && e.hp > 0 && !(killedSet && killedSet.has(`${targetZone}:${e.id}`)));
          if (sp.length > 0) {
            sp.forEach((e) => cache.enemies.set(e.id, e));
            outMsg.spawned = sp;
            hasPayload = true;
          }
        }
        if (Array.isArray(msg.updated) && msg.updated.length > 0) {
          const up: NetEnemyDelta[] = [];
          for (const d of msg.updated.slice(0, 36)) {
            const id = sanitizeText(d?.id, 32);
            if (!id) continue;
            const cached = cache.enemies.get(id);
            const clean: NetEnemyDelta = { id };
            let anyField = false;
            if (d.x !== undefined) {
              clean.x = Math.round(clampNum(d.x, -200, 6000, cached?.x ?? 120));
              if (cached) cached.x = clean.x;
              anyField = true;
            }
            if (d.y !== undefined) {
              clean.y = Math.round(clampNum(d.y, -200, 3000, cached?.y ?? 220));
              if (cached) cached.y = clean.y;
              anyField = true;
            }
            if (d.vx !== undefined) {
              clean.vx = Math.round(clampNum(d.vx, -1000, 1000, 0));
              if (cached) cached.vx = clean.vx;
              anyField = true;
            }
            if (d.vy !== undefined) {
              clean.vy = Math.round(clampNum(d.vy, -1000, 1000, 0));
              if (cached) cached.vy = clean.vy;
              anyField = true;
            }
            if (d.hp !== undefined) {
              clean.hp = Math.round(clampNum(d.hp, 0, 1e12, 0));
              if (cached) cached.hp = clean.hp;
              anyField = true;
            }
            if (d.max !== undefined) {
              clean.max = Math.round(clampNum(d.max, 1, 1e12, 1));
              if (cached) cached.max = clean.max;
              anyField = true;
            }
            if (d.face !== undefined) {
              clean.face = (d.face === -1 ? -1 : 1) as -1 | 1;
              if (cached) cached.face = clean.face;
              anyField = true;
            }
            if (d.spiritShield !== undefined) {
              clean.spiritShield = Boolean(d.spiritShield);
              if (cached) cached.spiritShield = clean.spiritShield || undefined;
              anyField = true;
            }
            if (d.phaseInvuln !== undefined) {
              clean.phaseInvuln = Boolean(d.phaseInvuln);
              if (cached) cached.phaseInvuln = clean.phaseInvuln || undefined;
              anyField = true;
            }
            if (anyField) up.push(clean);
          }
          if (up.length > 0) {
            outMsg.updated = up;
            hasPayload = true;
          }
        }
        if (Array.isArray(msg.removed) && msg.removed.length > 0) {
          const rem = msg.removed.slice(0, 36).map((s) => sanitizeText(s, 32)).filter(Boolean);
          if (rem.length > 0) {
            rem.forEach((id) => cache.enemies.delete(id));
            outMsg.removed = rem;
            hasPayload = true;
          }
        }
      }

      if (hasPayload) {
        cache.seq += 1;
        outMsg.seq = cache.seq;
        const peers = this.socketsByRoom.get(roomId);
        if (peers) {
          let deltaRaw: string | null = null;
          let fullRaw: string | null = null;
          peers.forEach((p, id) => {
            if (id === sender.playerId) return;
            const pl = room.players[id];
            if (!pl || pl.zoneId !== targetZone) return;
            // Full-before-delta guarantee: any peer who hasn't received the initial full snapshot
            // for this zone gets the complete cached snapshot (including static metadata) first!
            if (outMsg.full || this.peerSyncedEnemyZone.get(id) !== targetZone) {
              if (fullRaw === null) {
                fullRaw = JSON.stringify({
                  type: 'enemies:sync_broadcast',
                  hostId: cache.hostId,
                  zoneId: targetZone,
                  seq: cache.seq,
                  full: true,
                  kills: cache.kills,
                  need: cache.need,
                  door: cache.door,
                  roomCleared: cache.roomCleared,
                  enemies: Array.from(cache.enemies.values())
                } as ServerNetMessage);
              }
              try {
                p.send(fullRaw);
                this.peerSyncedEnemyZone.set(id, targetZone);
              } catch {
                /* ignore */
              }
            } else {
              if (deltaRaw === null) deltaRaw = JSON.stringify(outMsg);
              try {
                p.send(deltaRaw);
              } catch {
                /* ignore */
              }
            }
          });
        }
      }
      return;
    }

    if (msg.type === 'enemies:request') {
      const targetZone = sanitizeText(msg.zoneId, 64) || sender.zoneId;
      // Serve immediately from authoritative server cache if present, AND still notify host if empty
      if (this.sendFullCachedZoneEnemies(peer, roomId, targetZone)) {
        return;
      }
      this.peerSyncedEnemyZone.delete(sender.playerId);
      this.broadcastZone(
        roomId,
        targetZone,
        {
          type: 'enemies:request_broadcast',
          requesterId: sender.playerId,
          zoneId: targetZone
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'enemy:attack' && msg.attack && typeof msg.attack === 'object') {
      const evId = sanitizeText(msg.eventId, 48) || `eatk_${Date.now()}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const atk = msg.attack;
      const targetZone = sanitizeText(atk.zoneId, 64) || sender.zoneId;
      this.broadcastZone(
        roomId,
        targetZone,
        {
          type: 'enemy:attack_broadcast',
          eventId: evId,
          hostId: sender.playerId,
          attack: {
            zoneId: targetZone,
            kind: atk.kind === 'hazard' ? 'hazard' : 'shot',
            x: Math.round(clampNum(atk.x, -200, 6000, 120)),
            y: Math.round(clampNum(atk.y, -200, 3000, 220)),
            vx: atk.vx !== undefined ? Math.round(clampNum(atk.vx, -900, 900, 0)) : undefined,
            vy: atk.vy !== undefined ? Math.round(clampNum(atk.vy, -900, 900, 0)) : undefined,
            dmg: Math.round(clampNum(atk.dmg, 1, 10_000_000, 10)),
            col: sanitizeText(atk.col, 24) || '#ff6b7a',
            elem: sanitizeText(atk.elem, 20) || 'phys',
            elemRatio: atk.elemRatio !== undefined ? Math.round(clampNum(atk.elemRatio, 0, 1, 0) * 100) / 100 : undefined,
            t: atk.t !== undefined ? Math.round(clampNum(atk.t, 0.1, 4, 0.8) * 100) / 100 : undefined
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
      const targetZone = sanitizeText(kl.zoneId, 64) || sender.zoneId;
      const evId = sanitizeText(msg.eventId, 48) || `ek_${targetZone}_${eid}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      // Guarantee each enemy death broadcasts at most once across the zone!
      if (!this.markEnemyKilledOnce(roomId, targetZone, eid)) return;
      // Remove immediately from cached zone enemy state so joining/reconnecting peers never see a dead ghost
      const cache = this.zoneEnemiesByRoom.get(roomId)?.get(targetZone);
      if (cache) {
        cache.enemies.delete(eid);
        cache.kills = Math.max(cache.kills, Math.floor(clampNum(kl.kills, 0, 9999, 0)));
        if (kl.door) cache.door = true;
      }
      this.broadcastZone(
        roomId,
        targetZone,
        {
          type: 'enemy:killed_broadcast',
          eventId: evId,
          hostId: sender.playerId,
          kill: {
            zoneId: targetZone,
            enemyId: eid,
            x: Math.round(clampNum(kl.x, -200, 6000, 120)),
            y: Math.round(clampNum(kl.y, -200, 3000, 220)),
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
      const z = sanitizeText(msg.zoneId, 64) || sender.zoneId;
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
        zoneId: sanitizeText(msg.zoneId, 64) || sender.zoneId,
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
      return;
    }

    // === SHARED ENDGAME HUB ASTROLABE PORTALS ===
    if (msg.type === 'hub:open_astrolabe' && msg.astrolabe && typeof msg.astrolabe === 'object') {
      const evId = sanitizeText(msg.eventId, 48) || `hap_${Date.now()}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      if (!room.astrolabePortals) room.astrolabePortals = {};
      const portalId = sanitizeText(msg.portalId, 48) || `ap_${crypto.randomBytes(4).toString('hex')}`;
      // Keep max 4 active portals in the Endgame Hub (replace previous portal owned by same player)
      Object.keys(room.astrolabePortals).forEach((pid) => {
        if (room.astrolabePortals![pid]?.ownerId === sender.playerId) {
          delete room.astrolabePortals![pid];
        }
      });
      const keys = Object.keys(room.astrolabePortals);
      if (keys.length >= 4) delete room.astrolabePortals[keys[0]];
      const ast = msg.astrolabe;
      const cleanAst = {
        id: sanitizeText(ast.id, 48) || portalId,
        name: sanitizeText(ast.name, 56) || 'Charted Astrolabe',
        region: sanitizeText(ast.region, 32) || 'whisperwood',
        tier: Math.floor(clampNum(ast.tier, 1, 20, 1)),
        ilvl: Math.floor(clampNum(ast.ilvl, 1, 150, 35)),
        rarity: Math.floor(clampNum(ast.rarity, 0, 4, 1)),
        quantBonus: Math.round(clampNum(ast.quantBonus, 0, 500, 0)),
        rarityBonus: Math.round(clampNum(ast.rarityBonus, 0, 500, 0)),
        packBonus: Math.round(clampNum(ast.packBonus, 0, 300, 0)),
        corrupted: Boolean(ast.corrupted),
        mods: Array.isArray(ast.mods)
          ? ast.mods.slice(0, 8).map((m: any) => ({
              id: sanitizeText(m?.id, 32),
              label: sanitizeText(m?.label, 64),
              key: sanitizeText(m?.key, 32),
              val: clampNum(m?.val, -500, 500, 0)
            }))
          : []
      };
      const portal: SharedAstrolabePortal = {
        portalId,
        ownerId: sender.playerId,
        ownerName: sender.name,
        zoneId: `run:ast_${portalId}:${cleanAst.region}:1`,
        astrolabe: cleanAst,
        x: Math.round(clampNum(msg.x, 80, 1800, 520)),
        y: Math.round(clampNum(msg.y, 80, 900, 320)),
        createdAt: Date.now()
      };
      room.astrolabePortals[portalId] = portal;
      this.broadcast(roomId, { type: 'hub:astrolabe_portal', eventId: evId, portal });
      return;
    }

    if (msg.type === 'hub:close_astrolabe') {
      const portalId = sanitizeText(msg.portalId, 48);
      if (!portalId || !room.astrolabePortals || !room.astrolabePortals[portalId]) return;
      delete room.astrolabePortals[portalId];
      this.broadcast(roomId, {
        type: 'hub:astrolabe_closed',
        eventId: sanitizeText(msg.eventId, 48) || `hcp_${portalId}`,
        portalId
      });
      return;
    }

    // === BATCHED SOFTCORE SPITE SYNC (sent only every 10 Spite earned to minimize WS traffic) ===
    if (msg.type === 'spite:batch') {
      const evId = sanitizeText(msg.eventId, 48) || `spb_${Date.now()}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const deltaSpite = Math.floor(clampNum(msg.deltaSpite, 0, 10000, 0));
      const totalSpite = Math.floor(clampNum(msg.totalSpite, 0, 10_000_000, 0));
      if (deltaSpite <= 0) return;
      this.sendTo(peer, {
        type: 'spite:ack',
        eventId: evId,
        playerId: sender.playerId,
        totalSpite
      });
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
      activeAuras: Array.isArray(rawPlayer?.activeAuras)
        ? Array.from(new Set(rawPlayer.activeAuras.slice(0, 16).map((a) => sanitizeText(a, 32)).filter(Boolean))).sort()
        : [],
      auraEffPct: Math.round(clampNum(rawPlayer?.auraEffPct, 0, 500, 0)),
      minions: [],
      zoneId: sanitizeText(rawPlayer?.zoneId, 64) || room.zoneId,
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

    this.peerSyncedEnemyZone.delete(peer.id);
    this.sendTo(peer, {
      type: 'room:init',
      snapshot: room,
      localPlayerId: peer.id,
      protocolVersion: COOP_PROTOCOL_VERSION,
      appVersion: APP_VERSION
    });
    // Guarantee joining/reconnecting player receives complete cached enemy snapshot (including static metadata)
    // BEFORE any delta updates begin!
    if (presence.zoneId && presence.zoneId !== 'hub' && presence.zoneId !== 'endgame_hub') {
      if (!this.sendFullCachedZoneEnemies(peer, roomId, presence.zoneId)) {
        this.broadcastZone(
          roomId,
          presence.zoneId,
          { type: 'enemies:request_broadcast', requesterId: peer.id, zoneId: presence.zoneId },
          peer.id
        );
      }
    }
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
    const departingZone = room.players[playerId]?.zoneId || '';
    if (p) p.roomId = undefined;
    delete room.players[playerId];
    peers.delete(playerId);
    this.peerSyncedEnemyZone.delete(playerId);
    this.playerDeltaSeq.delete(playerId);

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
      this.seenEventsByRoom.delete(roomId);
      this.killedByRoom.delete(roomId);
      this.zoneEnemiesByRoom.delete(roomId);
    } else if (departingZone) {
      this.pruneEmptyZoneState(roomId, departingZone);
    }
  }

  private pruneEmptyZoneState(roomId: string, zoneId: string): void {
    if (!zoneId) return;
    const room = this.rooms.get(roomId);
    if (!room) return;
    const anyLeftInZone = Object.values(room.players).some((pl) => pl && pl.zoneId === zoneId);
    if (anyLeftInZone) return;

    // Clear all ground drops belonging to this now-empty zone (including Hub!)
    let removedDrops = 0;
    for (const dropId of Object.keys(room.groundDrops)) {
      if (room.groundDrops[dropId]?.zoneId === zoneId) {
        delete room.groundDrops[dropId];
        removedDrops++;
      }
    }
    if (removedDrops > 0) {
      this.broadcast(roomId, { type: 'drop:zone_cleared', zoneId });
    }

    // Clear cached enemies & kill log for empty non-hub dungeon zone so re-entry starts clean with zero ghosts
    if (zoneId !== 'hub' && zoneId !== 'endgame_hub') {
      const zMap = this.zoneEnemiesByRoom.get(roomId);
      if (zMap) zMap.delete(zoneId);
      const kSet = this.killedByRoom.get(roomId);
      if (kSet) {
        const prefix = `${zoneId}:`;
        kSet.forEach((entry) => {
          if (entry.startsWith(prefix)) kSet.delete(entry);
        });
      }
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

  private broadcastZone(roomId: string, zoneId: string, msg: ServerNetMessage, excludeId?: string): void {
    const room = this.rooms.get(roomId);
    const peers = this.socketsByRoom.get(roomId);
    if (!room || !peers) return;
    let raw: string | null = null;
    peers.forEach((p, id) => {
      if (id === excludeId) return;
      const pl = room.players[id];
      if (!pl || pl.zoneId !== zoneId) return;
      if (raw === null) raw = JSON.stringify(msg);
      try {
        p.send(raw);
      } catch {
        /* ignore */
      }
    });
  }
}
