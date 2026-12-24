/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AstrolabeChartState } from '../astrolabeChart';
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

import { APP_VERSION, COOP_PROTOCOL_VERSION } from '../version';

export { APP_VERSION, COOP_PROTOCOL_VERSION };
export const MULTIPLAYER_ENABLED = true;

export type PartyRole = 'leader' | 'member';
export type HeroClassId = 'melee' | 'ranger' | 'mage' | 'summoner' | 'thief' | 'gunblade' | 'spellblade';

export interface NetMinionState {
  id: string;
  archId: string;
  x: number;
  y: number;
  face: -1 | 1;
  hp: number;
  maxHp: number;
  seed?: number;
}

export interface CoopProgressPayload {
  deep: number;
  region: string;
  storyAct: number;
  best: number;
  overflowUnlocked?: boolean;
  bossKilled?: string;
  clearedActs?: Record<string, boolean>;
}

export interface PlayerPresence {
  playerId: string;
  name: string;
  cls: HeroClassId;
  race: string;
  lvl: number;
  prestige: number;
  rarityLuck: number;
  partyColor?: string;
  equippedTitle?: string | null;
  appearance?: Record<string, any>;
  gearVisuals?: {
    main?: { base: string; rar?: number; u?: string };
    off?: { base: string; rar?: number; u?: string };
    armor?: { base: string; rar?: number; u?: string };
    helm?: { base: string; rar?: number; u?: string };
  };
  x: number;
  y: number;
  z?: number;
  vx: number;
  vy: number;
  face: -1 | 1;
  aimAngle?: number;
  onGround?: boolean;
  roll?: number;
  swing?: number;
  hp: number;
  maxHp: number;
  es?: number;
  maxEs?: number;
  spectral?: boolean;
  downed?: boolean;
  activeAuras?: string[];
  auraEffPct?: number;
  minions?: NetMinionState[];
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
  protocolVersion?: string;
}

export interface TradeOfferPayload {
  gold: number;
  brandFlux?: number;
  items: any[]; // Gear items offered
  brands?: any[]; // Weapon Brands (attuned or unattuned)
  jewels?: any[]; // Skill Web Jewels
  gems?: any[]; // Legendary Gems
  setPieces?: any[]; // Raid / Endgame Set Pieces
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
  name: string;
  rar: number;
  base: string;
  ilvl: number;
  enhance?: number;
  isFlask?: boolean;
  isGem?: boolean;
  corrupted?: boolean;
  /** Omitted in broadcast summaries to save bandwidth; delivered only on drop:claimed to the winning player */
  item?: any;
}

export interface SharedAstrolabePortal {
  portalId: string;
  ownerId: string;
  ownerName: string;
  zoneId: string;
  astrolabe: any;
  x: number;
  y: number;
  createdAt: number;
}

export interface CombatActionPayload {
  kind: 'melee' | 'shoot' | 'skill';
  zoneId: string;
  x: number;
  y: number;
  ang: number;
  color?: string;
  weapon?: string;
  skillId?: string;
  reach?: number;
  twoHand?: boolean;
  magic?: boolean;
  wave?: boolean;
  smallMagic?: boolean;
  sceptreMark?: boolean;
  count?: number;
  spread?: number;
  spd?: number;
  aoe?: number;
}

export interface NetEnemyState {
  id: string;
  t: string;
  name: string;
  rar: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  hp: number;
  max: number;
  face: -1 | 1;
  col?: string;
  elem?: string;
  boss?: boolean;
  bossId?: string;
  sprite?: string;
  defId?: string;
  role?: string;
  projColor?: string;
  pinnacleId?: string;
  secretId?: string;
  essenceBossId?: string;
  affixes?: string[];
  mods?: string[];
  st?: string[];
  spiritShield?: boolean;
  phaseInvuln?: boolean;
  isEchoPillar?: boolean;
  symbolId?: string;
  pillarOrder?: number;
  isRaidTether?: boolean;
  isMirrorHusk?: boolean;
}

export interface NetRaidSymbolRelic {
  id: string;
  symbol: string;
  order: number;
  x: number;
  y: number;
  heldBy?: string | null;
  dunked?: boolean;
  expireTimer?: number;
}

export interface NetWardenRitualState {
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
}

export type RaidInteractKind =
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
  | 'stele';

export interface EnemyAttackPayload {
  zoneId: string;
  kind: 'shot' | 'hazard';
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  r?: number;
  label?: string;
  dmg: number;
  col?: string;
  elem?: string;
  elemRatio?: number;
  t?: number;
}

export interface EnemyKilledPayload {
  zoneId: string;
  enemyId: string;
  x: number;
  y: number;
  boss: boolean;
  rarity: number;
  col?: string;
  elem?: string;
  gold: number;
  xp: number;
  kills: number;
  need: number;
  door: boolean;
  depth?: number;
  isMidBoss?: boolean;
  midBossName?: string;
  essenceBossId?: string;
  essenceReward?: number;
  secretBossId?: string;
  pinnacleBossId?: string;
  pinnacleTier?: number;
  reliquaryBossId?: string;
  raidBossId?: string;
  isEndlessWarden?: boolean;
}

export interface NetMinionDelta {
  id: string;
  x?: number;
  y?: number;
  face?: -1 | 1;
  hp?: number;
  maxHp?: number;
}

export interface NetEnemyDelta {
  id: string;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  hp?: number;
  max?: number;
  face?: -1 | 1;
  spiritShield?: boolean;
  phaseInvuln?: boolean;
}

export interface RoomRaidSnapshot {
  runId: string;
  stage: number;
  segmentId?: string;
  seed: number;
  symbolSeq: string[];
  practice: boolean;
  bossHpPct?: number; // 0..1000 quantized
  phase?: number;
  arenaPhase?: number;
  pulled?: boolean;
  wipes?: number;
  sideKeyFound?: boolean;
}

export interface RaidWipeStatPayload {
  label: string;
  value: string;
  accent?: string;
}

export interface RoomStateSnapshot {
  roomId: string;
  name: string;
  isPublic: boolean;
  seed: number;
  zoneSeeds?: Record<string, number>;
  leaderId: string;
  zoneId: string;
  areaLvl: number;
  prestigeLvl: number;
  players: Record<string, PlayerPresence>;
  groundDrops: Record<string, SharedGroundDrop>;
  astrolabePortals?: Record<string, SharedAstrolabePortal>;
  astrolabeChart?: AstrolabeChartState | null;
  astrolabeChartHostId?: string;
  activeRaid?: RoomRaidSnapshot | null;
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
      zoneSeeds?: Record<string, number>;
      astrolabeChart?: AstrolabeChartState | null;
      protocolVersion?: string;
      appVersion?: string;
      player: Omit<PlayerPresence, 'role' | 'updatedAt'>;
    }
  | {
      type: 'room:join';
      eventId: string;
      roomId: string;
      protocolVersion?: string;
      appVersion?: string;
      player: Omit<PlayerPresence, 'role' | 'updatedAt'>;
    }
  | { type: 'room:leave'; eventId: string }
  | { type: 'room:list' }
  | {
      type: 'player:move';
      seq: number;
      x?: number;
      y?: number;
      vx?: number;
      vy?: number;
      face?: -1 | 1;
      aimAngle?: number;
      onGround?: boolean;
      roll?: number;
      swing?: number;
      hp?: number;
      maxHp?: number;
      es?: number;
      maxEs?: number;
      spectral?: boolean;
      downed?: boolean;
      activeAuras?: string[];
      auraEffPct?: number;
      minions?: NetMinionState[];
      minionDeltas?: NetMinionDelta[];
      minionsRemoved?: string[];
      zoneId?: string;
      lvl?: number;
      prestige?: number;
      rarityLuck?: number;
    }
  | {
      type: 'player:profile';
      eventId: string;
      name: string;
      cls: HeroClassId;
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
    }
  | { type: 'combat:action'; eventId: string; action: CombatActionPayload }
  | {
      type: 'combat:hit';
      eventId: string;
      zoneId: string;
      enemyId: string;
      dmg: number;
      crit: boolean;
      color?: string;
      status?: string;
    }
  | {
      type: 'enemies:sync';
      zoneId: string;
      seq?: number;
      full?: boolean;
      kills?: number;
      need?: number;
      door?: boolean;
      roomCleared?: boolean;
      enemies?: NetEnemyState[];
      spawned?: NetEnemyState[];
      updated?: NetEnemyDelta[];
      removed?: string[];
    }
  | { type: 'enemies:request'; zoneId: string }
  | { type: 'zone:seed_set'; zoneId: string; seed: number }
  | { type: 'enemy:attack'; eventId: string; attack: EnemyAttackPayload }
  | { type: 'enemy:killed'; eventId: string; kill: EnemyKilledPayload }
  | { type: 'enemy:spirit_break'; eventId: string; zoneId: string; enemyId: string }
  | { type: 'coop:revive'; eventId: string; targetPlayerId: string }
  | { type: 'coop:party_wipe'; eventId: string; zoneId: string }
  | { type: 'coop:progress'; eventId: string; progress: CoopProgressPayload }
  | { type: 'drop:spawn'; eventId: string; dropId: string; x: number; y: number; zoneId: string; item: any }
  | { type: 'drop:claim'; eventId: string; dropId: string }
  | { type: 'chat:send'; eventId: string; text: string }
  | { type: 'trade:request'; eventId: string; targetPlayerId: string }
  | { type: 'trade:respond'; eventId: string; tradeId: string; accept: boolean }
  | { type: 'trade:update'; eventId: string; tradeId: string; offer: TradeOfferPayload }
  | { type: 'trade:lock'; eventId: string; tradeId: string; locked: boolean }
  | { type: 'trade:confirm'; eventId: string; tradeId: string }
  | { type: 'trade:cancel'; eventId: string; tradeId: string }
  | {
      type: 'hub:open_astrolabe';
      eventId: string;
      portalId: string;
      astrolabe: any;
      x: number;
      y: number;
    }
  | { type: 'hub:close_astrolabe'; eventId: string; portalId: string }
  | { type: 'astrolabe_chart:sync'; eventId: string; chart: AstrolabeChartState }
  | { type: 'spite:batch'; eventId: string; deltaSpite: number; totalSpite: number }
  // === LEAN EVENT-DRIVEN CISTERN RAID SYNC ===
  | {
      type: 'raid:stage_start';
      eventId: string;
      runId: string;
      stage: number;
      segmentId?: string;
      seed: number;
      symbolSeq: string[];
      practice: boolean;
      spawnSide?: 'west' | 'east' | 'door';
      preserveCleared?: boolean;
    }
  | {
      type: 'raid:interact';
      eventId: string;
      kind: RaidInteractKind;
      id: string;
      token: string;
    }
  | {
      type: 'raid:interact_result';
      eventId: string;
      kind: RaidInteractKind;
      id: string;
      token: string;
      success: boolean;
      nextIdx: number;
      byPlayerId: string;
    }
  | { type: 'raid:boss_hp'; hpPct: number; phase: number }
  | {
      type: 'raid:wipe';
      eventId: string;
      reason: string;
      stage: number;
      wipes: number;
      stats: RaidWipeStatPayload[];
      isDisconnectHalt?: boolean;
    }
  | { type: 'raid:checkpoint'; eventId: string; stage: number }
  | {
      type: 'raid:zone_update';
      stillWaterX: number;
      stillWaterY?: number;
      riptides: number[];
      waterY: number;
      instab: number;
      segmentId?: string;
      arenaPhase?: number;
      twinsState?: 'A' | 'B' | 'C';
      mirrorShield?: boolean;
      stillWaterHeld?: boolean;
      pillarSeq?: string[];
      symbolRelics?: NetRaidSymbolRelic[];
      conduitSlammed?: boolean;
      sideKeyFound?: boolean;
      dunkedCount?: number;
      floodInset?: number;
      stage1SeqStarted?: boolean;
      wardenRitual?: NetWardenRitualState;
      safeZone?: { x: number; y: number; r: number; active: boolean; warning?: boolean };
    }
  | {
      type: 'raid:whisper';
      eventId: string;
      text: string;
      durationSec?: number;
      whisperId?: string;
      replace?: boolean;
      source?: 'cistern' | 'boss';
      speaker?: string;
    }
  | {
      type: 'raid:twins_state';
      eventId: string;
      state: 'A' | 'B' | 'C';
      transitionT: number;
      stillWaterX: number;
      stillWaterY: number;
      irisOpen: boolean;
    }
  | { type: 'raid:pull'; eventId: string; stage: number; countdown: number }
  | {
      type: 'raid:complete';
      eventId: string;
      runId: string;
      timeSec: number;
      wipes: number;
      deaths: number;
      practice: boolean;
      triumphs: string[];
    }
  // === COMPLETION-ONLY TRIUMPHS & TITLES (ZERO PROGRESS TRAFFIC) ===
  | { type: 'triumph:completed'; eventId: string; triumphIds: string[]; totalCompleted: number; totalPoints: number }
  | { type: 'title:equipped'; eventId: string; titleId: string | null }
  | { type: 'batch'; msgs: ClientNetMessage[] };

// Server -> Client events
export type ServerNetMessage =
  | { type: 'room:list_res'; rooms: RoomSummary[]; protocolVersion?: string; appVersion?: string }
  | { type: 'room:init'; snapshot: RoomStateSnapshot; localPlayerId: string; protocolVersion?: string; appVersion?: string }
  | { type: 'room:meta'; playerCount: number; minPlayerLvl: number; combinedRarity: number; leaderId?: string }
  | { type: 'user:joined'; eventId: string; player: PlayerPresence; playerCount: number; minPlayerLvl: number; combinedRarity: number; leaderId?: string }
  | { type: 'user:left'; eventId: string; playerId: string; playerCount: number; minPlayerLvl: number; combinedRarity: number; leaderId?: string }
  | {
      type: 'player:delta';
      playerId: string;
      seq?: number;
      x?: number;
      y?: number;
      vx?: number;
      vy?: number;
      face?: -1 | 1;
      aimAngle?: number;
      onGround?: boolean;
      roll?: number;
      swing?: number;
      hp?: number;
      maxHp?: number;
      es?: number;
      maxEs?: number;
      spectral?: boolean;
      downed?: boolean;
      activeAuras?: string[];
      auraEffPct?: number;
      minions?: NetMinionState[];
      minionDeltas?: NetMinionDelta[];
      minionsRemoved?: string[];
      zoneId?: string;
      lvl?: number;
      prestige?: number;
      rarityLuck?: number;
      serverAt?: number;
    }
  | {
      type: 'player:profile_updated';
      eventId: string;
      playerId: string;
      name: string;
      cls: HeroClassId;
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
    }
  | { type: 'combat:action_broadcast'; eventId: string; playerId: string; action: CombatActionPayload }
  | {
      type: 'combat:hit_broadcast';
      eventId: string;
      playerId: string;
      zoneId: string;
      enemyId: string;
      dmg: number;
      crit: boolean;
      color?: string;
      status?: string;
    }
  | {
      type: 'enemies:sync_broadcast';
      hostId: string;
      zoneId: string;
      seq?: number;
      full?: boolean;
      kills?: number;
      need?: number;
      door?: boolean;
      roomCleared?: boolean;
      enemies?: NetEnemyState[];
      spawned?: NetEnemyState[];
      updated?: NetEnemyDelta[];
      removed?: string[];
      serverAt?: number;
    }
  | { type: 'enemies:request_broadcast'; requesterId: string; zoneId: string }
  | { type: 'zone:seed_sync'; zoneSeeds: Record<string, number> }
  | { type: 'enemy:attack_broadcast'; eventId: string; hostId: string; attack: EnemyAttackPayload }
  | { type: 'enemy:killed_broadcast'; eventId: string; hostId: string; kill: EnemyKilledPayload }
  | { type: 'enemy:spirit_break_broadcast'; eventId: string; playerId: string; zoneId: string; enemyId: string }
  | { type: 'coop:revived'; eventId: string; targetPlayerId: string; reviverId: string; reviverName: string }
  | { type: 'coop:party_wipe_broadcast'; eventId: string; zoneId: string; triggeredBy: string }
  | { type: 'coop:progress_broadcast'; eventId: string; playerId: string; progress: CoopProgressPayload }
  | { type: 'drop:spawned'; eventId: string; drop: SharedGroundDrop }
  | { type: 'drop:claimed'; eventId: string; dropId: string; playerId: string; item?: any }
  | { type: 'drop:zone_cleared'; zoneId: string }
  | { type: 'chat:broadcast'; eventId: string; playerId: string; name: string; text: string; at: number }
  | { type: 'trade:incoming'; trade: TradeSessionState }
  | { type: 'trade:state'; trade: TradeSessionState }
  | { type: 'trade:complete'; tradeId: string; received: TradeOfferPayload; gave: TradeOfferPayload; partnerName: string }
  | { type: 'trade:cancelled'; tradeId: string; reason: string }
  | { type: 'hub:astrolabe_portal'; eventId: string; portal: SharedAstrolabePortal }
  | { type: 'hub:astrolabe_closed'; eventId: string; portalId: string }
  | { type: 'astrolabe_chart:updated'; eventId: string; hostId: string; hostName: string; chart: AstrolabeChartState | null }
  | { type: 'spite:ack'; eventId: string; playerId: string; totalSpite: number }
  // === LEAN EVENT-DRIVEN CISTERN RAID BROADCASTS ===
  | {
      type: 'raid:stage_start';
      eventId: string;
      hostId: string;
      runId: string;
      stage: number;
      segmentId?: string;
      seed: number;
      symbolSeq: string[];
      practice: boolean;
      spawnSide?: 'west' | 'east' | 'door';
      preserveCleared?: boolean;
    }
  | {
      type: 'raid:interact';
      eventId: string;
      playerId: string;
      kind: RaidInteractKind;
      id: string;
      token: string;
    }
  | {
      type: 'raid:interact_result';
      eventId: string;
      kind: RaidInteractKind;
      id: string;
      token: string;
      success: boolean;
      nextIdx: number;
      byPlayerId: string;
    }
  | { type: 'raid:boss_hp'; hpPct: number; phase: number }
  | {
      type: 'raid:wipe';
      eventId: string;
      reason: string;
      stage: number;
      wipes: number;
      stats: RaidWipeStatPayload[];
      isDisconnectHalt?: boolean;
    }
  | { type: 'raid:checkpoint'; eventId: string; stage: number }
  | {
      type: 'raid:zone_update';
      stillWaterX: number;
      stillWaterY?: number;
      riptides: number[];
      waterY: number;
      instab: number;
      segmentId?: string;
      arenaPhase?: number;
      twinsState?: 'A' | 'B' | 'C';
      mirrorShield?: boolean;
      stillWaterHeld?: boolean;
      pillarSeq?: string[];
      symbolRelics?: NetRaidSymbolRelic[];
      conduitSlammed?: boolean;
      sideKeyFound?: boolean;
      dunkedCount?: number;
      floodInset?: number;
      stage1SeqStarted?: boolean;
      wardenRitual?: NetWardenRitualState;
      safeZone?: { x: number; y: number; r: number; active: boolean; warning?: boolean };
    }
  | {
      type: 'raid:whisper';
      eventId: string;
      text: string;
      durationSec?: number;
      whisperId?: string;
      replace?: boolean;
      source?: 'cistern' | 'boss';
      speaker?: string;
    }
  | {
      type: 'raid:twins_state';
      eventId: string;
      state: 'A' | 'B' | 'C';
      transitionT: number;
      stillWaterX: number;
      stillWaterY: number;
      irisOpen: boolean;
    }
  | { type: 'raid:pull'; eventId: string; stage: number; countdown: number }
  | {
      type: 'raid:complete';
      eventId: string;
      runId: string;
      timeSec: number;
      wipes: number;
      deaths: number;
      practice: boolean;
      triumphs: string[];
    }
  | { type: 'triumph:announced'; eventId: string; playerId: string; name: string; triumphIds: string[]; totalCompleted: number; totalPoints: number }
  | { type: 'title:updated'; eventId: string; playerId: string; titleId: string | null }
  | { type: 'batch'; msgs: ServerNetMessage[] }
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
