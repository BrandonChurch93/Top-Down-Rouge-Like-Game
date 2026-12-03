// The events that come out of the rules (work/PHASE-1-MAP.md, 3.4): for the screens, the sound counts and
// the riders. One tagged union; each event carries the world tick it happened on. The sound events of
// game-plan/sound/cues.tsv are mapped from these outside the rules.
import type { ChestPlace, ChestSource, CheckpointWhy, DamageClass, DataId, EndRoute, EnemyForm, HandCard, Tick, Vec } from './types';

/** The tools of a hand (exact-rules C). */
export type Tool = 'reroll' | 'banish' | 'hold';

/** What a module hands to ctx.emit: an event without its tick (the context stamps it). */
export type SimEventBody =
  | { type: 'enemySpawned'; id: number; body: DataId; form: EnemyForm; pos: Vec }
  /**
   * Revision 1 says who sends it: enemies.damage for a body the enemies own, boss.damage for a body the
   * boss owns; one for each hit that lands (none for a hit on a gone or untargetable body); the weapons never.
   * Contract 2: `smite` is true when Smite acted on this hit (EnemyHit.smite as the weapons gave it), so the
   * scene can give it a number of its own (GAME-PLAN-settings.md l.38); absent when it did not.
   * `guarded` is true for a hit a frontal guard halved (hitGuarded, hits.ts): the scene shows a shield spark
   * and no flinch of the body (ENEMIES-behaviours.md l.163); `amount` is what landed after the guard. Absent
   * for every other hit.
   */
  | { type: 'enemyHit'; id: number; weapon: DataId; amount: number; crit: boolean; pos: Vec; smite?: boolean; guarded?: boolean }
  /**
   * `credit` (revision 1, the lead's ruling): true for every kill the rider earned, by a weapon or an effect
   * of his, a boss and a boss-owned body included; false only for a removal he did not earn: the field
   * clearing at a boss warning, the far removal, helpers removed with their boss, the level's end.
   * `helper` (revision 1, the manager's ruling): the body was a boss's or a lord's helper. The three kinds
   * (KillKind of types.ts; read them with killKind(event) of state.ts): a true kill counts everywhere; a
   * helper's kill counts for on-kill effects and the run's raw kills, not for lifetime kills, the Bestiary
   * or progress achievements, and pays no XP, gold or chest (LR1); a removal counts for nothing. A boss's
   * kill-equivalent event (boss_kill_proc_every_share) sends no enemyKilled: it is a kill in no tally.
   * Optional in revision 1 (killKind reads the form when it is absent); the sender sets it from the form.
   * Contract 2: `burning` is the Departure's (the record noteDeparture gives back): true when the body died
   * burning (the Fire death, BALANCE-build.md l.92); absent when it did not.
   */
  | { type: 'enemyKilled'; id: number; body: DataId; form: EnemyForm; weapon: DataId | null; credit: boolean; helper?: boolean; burning?: boolean; pos: Vec }
  | { type: 'riderHit'; class: DamageClass; raw: number; taken: number; attack: string; from: number }
  | { type: 'riderHealed'; amount: number; source: string }
  | { type: 'pickupCollected'; kind: string; amount: number; pos: Vec }
  | { type: 'xpGained'; amount: number; source: string }
  | { type: 'levelEarned'; level: number }
  | { type: 'handOpened'; handNo: number; cards: HandCard[] }
  | { type: 'toolUsed'; tool: Tool; handNo: number; position: number | null }
  | { type: 'handPicked'; handNo: number; position: number; card: HandCard }
  | { type: 'handSkipped'; handNo: number; xp: number }
  | { type: 'chestDropped'; id: number; source: ChestSource; pos: Vec }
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
  /** Revision 1 says the two counts: `left` the on-screen bodies that left their loot; `removed` all taken off. */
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
