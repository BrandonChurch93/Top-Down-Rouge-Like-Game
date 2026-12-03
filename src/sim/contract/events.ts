// The events that come out of the rules (work/PHASE-1-MAP.md, 3.4): for the screens, the sound counts and
// the riders. One tagged union; each event carries the world tick it happened on. The sound events of
// game-plan/sound/cues.tsv are mapped from these outside the rules.
import type { ChestPlace, CheckpointWhy, DamageClass, DataId, EndRoute, EnemyForm, HandCard, Tick, Vec } from './types';

/** The tools of a hand (exact-rules C). */
export type Tool = 'reroll' | 'banish' | 'hold';

/** What a module hands to ctx.emit: an event without its tick (the context stamps it). */
export type SimEventBody =
  | { type: 'enemySpawned'; id: number; body: DataId; form: EnemyForm; pos: Vec }
  | { type: 'enemyHit'; id: number; weapon: DataId; amount: number; crit: boolean; pos: Vec }
  | { type: 'enemyKilled'; id: number; body: DataId; form: EnemyForm; weapon: DataId | null; credit: boolean; pos: Vec }
  | { type: 'riderHit'; class: DamageClass; raw: number; taken: number; attack: string; from: number }
  | { type: 'riderHealed'; amount: number; source: string }
  | { type: 'pickupCollected'; kind: string; amount: number; pos: Vec }
  | { type: 'xpGained'; amount: number; source: string }
  | { type: 'levelEarned'; level: number }
  | { type: 'handOpened'; handNo: number; cards: HandCard[] }
  | { type: 'toolUsed'; tool: Tool; handNo: number; position: number | null }
  | { type: 'handPicked'; handNo: number; position: number; card: HandCard }
  | { type: 'handSkipped'; handNo: number; xp: number }
  | { type: 'chestDropped'; id: number; source: 'elite' | 'boss'; pos: Vec }
  | { type: 'chestOpened'; id: number; count: number }
  | { type: 'chestChoice'; id: number; choice: DataId | null }
  | { type: 'chestRedrawn'; id: number; redraw: number }
  | { type: 'chestCollected'; id: number; places: ChestPlace[]; gold: number }
  | { type: 'evolved'; item: DataId; into: DataId }
  | { type: 'fused'; parents: DataId[]; into: DataId }
  | { type: 'mutationStage'; element: string; stage: number }
  | { type: 'eliteArrived'; id: number; body: DataId; slot: number }
  | { type: 'eliteWithdrawn'; id: number; body: DataId; hp: number }
  | { type: 'eliteReturned'; id: number; body: DataId; hp: number }
  | { type: 'eventStarted'; kind: string }
  | { type: 'bossWarning'; fight: number; card: string }
  | { type: 'fieldCleared'; left: number; removed: number }
  | { type: 'ringLocked'; fight: number }
  | { type: 'bossOpen'; fight: number; open: boolean }
  | { type: 'bossKilled'; fight: number; card: string; last: boolean }
  | { type: 'quarterReached'; quarter: number }
  | { type: 'checkpoint'; why: CheckpointWhy; hash: string }
  | { type: 'revivePrompt' }
  | { type: 'revived' }
  | { type: 'runEnded'; route: EndRoute; bankedGold: number };

/** An event as it leaves the rules: with the world tick it happened on. */
export type SimEvent = SimEventBody & { tick: Tick };

/** Every event name, for the counts of the riders and the sound map. */
export const EVENT_TYPES = [
  'enemySpawned', 'enemyHit', 'enemyKilled', 'riderHit', 'riderHealed', 'pickupCollected', 'xpGained',
  'levelEarned', 'handOpened', 'toolUsed', 'handPicked', 'handSkipped', 'chestDropped', 'chestOpened',
  'chestChoice', 'chestRedrawn', 'chestCollected', 'evolved', 'fused', 'mutationStage', 'eliteArrived',
  'eliteWithdrawn', 'eliteReturned', 'eventStarted', 'bossWarning', 'fieldCleared', 'ringLocked', 'bossOpen',
  'bossKilled', 'quarterReached', 'checkpoint', 'revivePrompt', 'revived', 'runEnded',
] as const satisfies readonly SimEvent['type'][];
