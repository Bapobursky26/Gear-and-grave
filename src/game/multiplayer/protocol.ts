/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Live WebSocket Multiplayer Protocol
 *
 * Server-authoritative room coordination with:
 * - Public Multiplayer Hub listing & 6-char Join Codes
 * - Party scaling (+1x enemy scale per extra player)
 * - Combined Party Rarity Luck aggregation
 * - Automatic Level Downscaling (lowest party member level broadcast)
 * - Ground Item Drop sharing & Server-Validated Player-to-Player Trading
 */

export const MULTIPLAYER_ENABLED = true;

export type PartyRole = 'leader' | 'member';
export type HeroClassId = 'melee' | 'ranger' | 'mage' | 'summoner';

export interface PlayerPresence {
  playerId: string;
  name: string;
  cls: HeroClassId;
  race: string;
  lvl: number;
  prestige: number;
  rarityLuck: number;
  appearance?: Record<string, any>;
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: -1 | 1;
  hp: number;
  maxHp: number;
  es?: number;
  maxEs?: number;
  spectral?: boolean;
  zoneId: string;
  roomId: string;
  role: PartyRole;
  updatedAt: number;
}

export interface RoomSummary {
  roomId: string;
  name: string;
  hostName: string;
  zoneId: string;
  areaLvl: number;
  playerCount: number;
  maxPlayers: number;
  minPlayerLvl: number;
  combinedRarity: number;
  isPublic: boolean;
  createdAt: number;
}

export interface TradeOfferPayload {
  gold: number;
  items: any[]; // Gear items offered
}

export interface TradeSessionState {
  tradeId: string;
  roomId: string;
  aId: string;
  bId: string;
  aName: string;
  bName: string;
  aOffer: TradeOfferPayload;
  bOffer: TradeOfferPayload;
  aLocked: boolean;
  bLocked: boolean;
  aConfirmed: boolean;
  bConfirmed: boolean;
  status: 'pending' | 'open' | 'completed' | 'cancelled';
}

export interface SharedGroundDrop {
  dropId: string;
  ownerName: string;
  x: number;
  y: number;
  zoneId: string;
  item: any;
}

export interface RoomStateSnapshot {
  roomId: string;
  name: string;
  isPublic: boolean;
  seed: number;
  zoneId: string;
  areaLvl: number;
  prestigeLvl: number;
  players: Record<string, PlayerPresence>;
  groundDrops: Record<string, SharedGroundDrop>;
  playerCount: number;
  minPlayerLvl: number;
  combinedRarity: number;
  tick: number;
}

// Client -> Server events
export type ClientNetMessage =
  | {
      type: 'room:create';
      eventId: string;
      roomName: string;
      isPublic: boolean;
      zoneId: string;
      areaLvl: number;
      player: Omit<PlayerPresence, 'role' | 'updatedAt'>;
    }
  | {
      type: 'room:join';
      eventId: string;
      roomId: string;
      player: Omit<PlayerPresence, 'role' | 'updatedAt'>;
    }
  | { type: 'room:leave'; eventId: string }
  | { type: 'room:list' }
  | {
      type: 'player:move';
      seq: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      face: -1 | 1;
      hp: number;
      maxHp: number;
      es?: number;
      maxEs?: number;
      spectral?: boolean;
      zoneId: string;
      lvl: number;
      prestige: number;
      rarityLuck: number;
    }
  | { type: 'combat:hit'; eventId: string; enemyIdx: number; dmg: number; crit: boolean }
  | { type: 'drop:spawn'; eventId: string; dropId: string; x: number; y: number; zoneId: string; item: any }
  | { type: 'drop:claim'; eventId: string; dropId: string }
  | { type: 'chat:send'; eventId: string; text: string }
  | { type: 'trade:request'; eventId: string; targetPlayerId: string }
  | { type: 'trade:respond'; eventId: string; tradeId: string; accept: boolean }
  | { type: 'trade:update'; eventId: string; tradeId: string; offer: TradeOfferPayload }
  | { type: 'trade:lock'; eventId: string; tradeId: string; locked: boolean }
  | { type: 'trade:confirm'; eventId: string; tradeId: string }
  | { type: 'trade:cancel'; eventId: string; tradeId: string };

// Server -> Client events
export type ServerNetMessage =
  | { type: 'room:list_res'; rooms: RoomSummary[] }
  | { type: 'room:init'; snapshot: RoomStateSnapshot }
  | { type: 'room:meta'; playerCount: number; minPlayerLvl: number; combinedRarity: number }
  | { type: 'user:joined'; eventId: string; player: PlayerPresence; playerCount: number; minPlayerLvl: number; combinedRarity: number }
  | { type: 'user:left'; eventId: string; playerId: string; playerCount: number; minPlayerLvl: number; combinedRarity: number }
  | {
      type: 'player:delta';
      playerId: string;
      x: number;
      y: number;
      vx: number;
      vy: number;
      face: -1 | 1;
      hp: number;
      maxHp: number;
      es?: number;
      maxEs?: number;
      spectral?: boolean;
      zoneId: string;
      lvl: number;
      prestige: number;
      rarityLuck: number;
    }
  | { type: 'combat:hit_broadcast'; eventId: string; playerId: string; enemyIdx: number; dmg: number; crit: boolean }
  | { type: 'drop:spawned'; eventId: string; drop: SharedGroundDrop }
  | { type: 'drop:claimed'; eventId: string; dropId: string; playerId: string }
  | { type: 'chat:broadcast'; eventId: string; playerId: string; name: string; text: string; at: number }
  | { type: 'trade:incoming'; trade: TradeSessionState }
  | { type: 'trade:state'; trade: TradeSessionState }
  | { type: 'trade:complete'; tradeId: string; received: TradeOfferPayload; gave: TradeOfferPayload; partnerName: string }
  | { type: 'trade:cancelled'; tradeId: string; reason: string }
  | { type: 'error'; code: string; message: string };

/** Compute outgoing damage downscale factor when a higher-level player joins lower-level allies */
export function computePartyDamageScale(myLvl: number, minPartyLvl: number, playerCount: number): number {
  if (playerCount <= 1) return 1;
  const diff = Math.max(0, (myLvl || 1) - (minPartyLvl || 1));
  if (diff <= 3) return 1;
  // Keeps all equipped gear & mechanics, scales effective damage smoothly down to match target level power curve
  const myPow = Math.pow(1.072, Math.min(100, myLvl));
  const lowPow = Math.pow(1.072, Math.max(1, minPartyLvl + 2));
  return Math.max(0.05, Math.min(1, lowPow / myPow));
}
