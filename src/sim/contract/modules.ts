// The module interfaces, the context and the registry (work/PHASE-1-MAP.md, 3.1).
//
// A module is one object of its interface, exported from src/sim/<folder>/index.ts. It imports only
// src/sim/contract/, src/data/ and src/core/rng.ts, never another module's folder: what it needs of another
// module it calls through ctx.modules. Every function takes (state, ctx, ...). A step function changes the
// state in place and returns nothing.
import type { Stream } from '../../core/rng';
import type { SimData } from './data';
import type { SimEventBody } from './events';
import type { InputEvent } from './inputs';
import type { PlanDraw, RuleStream } from './streams';
import type { CheckpointWhy, DamageClass, DataId, EndRoute, Enemy, EnemyForm, GroundChest, Json, State, Vec } from './types';

/** What every function of a module is given beside the state. */
export interface Ctx {
  /** The data (see data.ts). A module may also call the typed access of src/data/index.ts itself. */
  readonly data: SimData;
  /** Every module. The only way from one module to another. */
  readonly modules: Modules;
  /** A kept stream of the rules, by its name. A draw in one never moves another. */
  stream(name: RuleStream): Stream;
  /**
   * One of the plan's four draws (exact-rules H3): made from the run seed, the stable object id and the
   * operation index, on a stream of its own. The outcome and the index are stored in state.draws; asked
   * again with the same kind, object and index it gives the stored outcome and draws nothing new.
   */
  draw<T extends Json>(kind: PlanDraw, object: number, op: number, make: (stream: Stream) => T): T;
  /** Send an event out of the rules. The context stamps the world tick. */
  emit(event: SimEventBody): void;
  /** A length of the plan in seconds as whole ticks (LR86). A timer: until = state.clock.tick + ctx.ticks(s). */
  ticks(seconds: number): number;
  /** Ask for a checkpoint where exact-rules H2 lists one. The loop makes it when the call of step() is whole. */
  checkpoint(why: CheckpointWhy): void;
}

// ---------------------------------------------------------------------------------------------------
// What passes between modules

/** A hit on the rider, before the safety windows, the armour and the Crushing cap. */
export interface RiderHit {
  class: DamageClass;
  /** The damage of the class before armour. */
  raw: number;
  /** The attack's name on its card ('contact' for a body's touch). */
  attack: string;
  /** The id of the enemy that struck; -1 when none. */
  from: number;
  /** True for a body's touch: it is also held by contact_damage_interval_s (ruling O13). */
  contact: boolean;
}

export interface RiderHitResult {
  /** False when a safety window or the contact interval turned it away. */
  landed: boolean;
  /** The health taken. */
  taken: number;
  /** True when the riders' "model's way" waived it by a draw (ruling O10; only with RunStart.modelWay on). */
  waived: boolean;
}

/** A hit of a weapon on an enemy. */
export interface EnemyHit {
  enemyId: number;
  /** The damage after the build's stat order; the enemies and the boss apply what is theirs (an open boss). */
  amount: number;
  weapon: DataId;
  crit: boolean;
}

export interface EnemyHitResult {
  dealt: number;
  killed: boolean;
}

/** What the director or the boss asks of the enemies module. */
export interface SpawnRequest {
  body: DataId;
  form: EnemyForm;
  pos: Vec;
  /** Health is the body's own times this (growth, the cap's toughness). */
  hpMult: number;
  /** For an elite that returns with its health (LR4): the health it left with; null for a full body. */
  hp: number | null;
  /** The slot of the minute plan or of the elite list it fills; -1 when none. */
  slot: number;
}

/** How a body leaves the field without being killed. */
export type RemoveHow =
  /** At a boss warning, on screen: no kill, no on-kill effect, its gems and coins stay where it fell. */
  | 'clearedOnScreen'
  /** At a boss warning, off screen, or left far behind: nothing. */
  | 'silent'
  /** An elite withdrawn with its health (LR4). */
  | 'withdrawn'
  /** Faded at Clear or at the end of a fight (helpers): nothing. */
  | 'faded';

/** A thing to put on the ground. */
export type GroundThing =
  | { kind: 'gem'; pos: Vec; xp: number }
  | { kind: 'coin'; pos: Vec; gold: number; line: string }
  | { kind: 'pickup'; pos: Vec; pickup: string; amount: number };

/** A recipe that is ready (an evolution or a fusion a chest may offer). */
export interface Recipe {
  /** The data id of the result. */
  into: DataId;
  kind: 'evolve' | 'fuse';
  /** The carried items it takes. */
  from: DataId[];
}

// ---------------------------------------------------------------------------------------------------
// The modules. "step N" names the row of STEPS in which the loop calls the function.

/** S2, src/sim/rider/: steering to motion, facing, health, hurt, safety windows, armour, healing, death, the revive. */
export interface RiderModule {
  /** At tick 0, after makeState: the rider's start from the data and the start's ranks. */
  init(state: State, ctx: Ctx): void;
  /** Step 1: take a `steer` input. */
  steer(state: State, ctx: Ctx, input: InputEvent & { type: 'steer' }): void;
  /** Step 5: steering to speed and facing; writes rider.prev, rider.pos and the view's centre. */
  move(state: State, ctx: Ctx): void;
  /**
   * Step 10: enemy damage to the rider. Tests every live hazard (the swept test for a capsule) and every
   * enemy with `contact` against the rider and lands what touches through `hurt`.
   */
  takeHits(state: State, ctx: Ctx): void;
  /** Step 11: healing and regeneration. A rider at zero health or under takes none (ruling O11). */
  regen(state: State, ctx: Ctx): void;
  /** Step 12: at zero health, the revive prompt if a charge is left, else the death moment: field.endRun('death'). */
  death(state: State, ctx: Ctx): void;
  /** Step 0: an input while the revive prompt is open. */
  overlayInput(state: State, ctx: Ctx, input: InputEvent): void;
  /** For the enemies and the boss: land a hit through the safety windows, the armour and the Crushing cap. */
  hurt(state: State, ctx: Ctx, hit: RiderHit): RiderHitResult;
  /** For the field and the cards: heal by an amount; gives what was healed. None at zero health or under. */
  heal(state: State, ctx: Ctx, amount: number, source: string): number;
  /** For the loop: the reward overlays have closed and live play goes on (overlay_safety_s; none after Pause). */
  rewardsClosed(state: State, ctx: Ctx): void;
}

/** S9, src/sim/field/: the things on the ground, collection, gold credit, settlement, the results receipt. */
export interface FieldModule {
  init(state: State, ctx: Ctx): void;
  /** Step 3: a quarter mark of the wave clock was reached. */
  quarter(state: State, ctx: Ctx, quarter: number): void;
  /** Step 8: Clear. Settle every dropped gem and coin, pay the unopened chests (chests.payUnopened), start the fly-in. */
  beginClear(state: State, ctx: Ctx): void;
  /** While the run is settling: one tick of the fly-in; at its end bank and set Victory. */
  settle(state: State, ctx: Ctx): void;
  /** Step 9: collect what is in reach; XP through cards.gainXp; a touched chest is noted in field.touchedChests. */
  collect(state: State, ctx: Ctx): void;
  /** Step 15: the gem merge. */
  cleanUp(state: State, ctx: Ctx): void;
  /** For the enemies and the boss: what a body leaves. `credit` false at a field clearing. */
  drop(state: State, ctx: Ctx, from: Enemy, credit: boolean): void;
  /** For any module: put one thing on the ground. */
  place(state: State, ctx: Ctx, thing: GroundThing): void;
  /** For any module: credit gold at once to a gold line of the plan. */
  addGold(state: State, ctx: Ctx, amount: number, line: string): void;
  /** For the rider and the loop: end the run by a route other than Clear; settle and set the phase. */
  endRun(state: State, ctx: Ctx, route: Exclude<EndRoute, 'clear'>): void;
}

/** S3, src/sim/weapons/: timers, aim, hit shapes, hits, statuses, the stat order, evolved forms, fusions, mutation. */
export interface WeaponsModule {
  /** At tick 0: the starter weapon into the build, then rebuild. */
  init(state: State, ctx: Ctx): void;
  /** Step 7: the weapons fire and hit, through enemies.damage. */
  fire(state: State, ctx: Ctx): void;
  /** For the cards and the chests: the build changed; make build.derived again by the stat order. */
  rebuild(state: State, ctx: Ctx): void;
  /** For the chests: the recipes ready now, in the order a chest shows them. */
  readyRecipes(state: State, ctx: Ctx): Recipe[];
  /** For the chests: make a ready recipe; then rebuild. */
  applyRecipe(state: State, ctx: Ctx, recipe: Recipe): void;
}

/** S4, src/sim/enemies/: the regular bodies, their elite forms, the named elite, attack cards, contact, removal. */
export interface EnemiesModule {
  init(state: State, ctx: Ctx): void;
  /** Step 6: pursuit, tells, strikes made into hazards, shots advanced. Moves the bodies it owns. */
  move(state: State, ctx: Ctx): void;
  /** Step 15: the far removal, and taking the gone bodies and the spent hazards out of the lists. */
  cleanUp(state: State, ctx: Ctx): void;
  /** For the director and the boss (helpers): put a body on the field. */
  spawn(state: State, ctx: Ctx, request: SpawnRequest): Enemy;
  /** For the weapons: a hit on any enemy. A body owned by the boss is passed on to boss.damage. */
  damage(state: State, ctx: Ctx, hit: EnemyHit): EnemyHitResult;
  /** For the weapons and the boss: kill a body: the kill count, its drop, its chest, its on-kill effects. */
  kill(state: State, ctx: Ctx, enemyId: number, weapon: DataId | null): void;
  /** For the boss and the director: take a body off the field without a kill. */
  remove(state: State, ctx: Ctx, enemyId: number, how: RemoveHow): void;
}

/** S5, src/sim/director/: the budget, the minute plan, caps, spawn places, elite slots, events. */
export interface DirectorModule {
  init(state: State, ctx: Ctx): void;
  /** Step 4: ordinary arrivals, and the elite and event arrivals that are due. */
  spawn(state: State, ctx: Ctx): void;
  /** For the boss: a warning starts; withdraw the live elites with their health (LR4). */
  withdrawElites(state: State, ctx: Ctx): void;
  /** For the boss: a middle boss is dead; waves go on and the held elites return. */
  resume(state: State, ctx: Ctx): void;
}

/** S6, src/sim/boss/: warning, field clearing, the ring, the bosses' loops, openings, helpers, payout, Clear. */
export interface BossModule {
  init(state: State, ctx: Ctx): void;
  /** Step 6: the warning's count, the boss's loop, its hazards. */
  move(state: State, ctx: Ctx): void;
  /** Step 14: the warning of state.due.bossWarning starts. Clears due.bossWarning, sets clock.held. */
  warning(state: State, ctx: Ctx): void;
  /** For the enemies: a weapon's hit on a body the boss owns. On the last boss's death sets clock.held to 'cleared'. */
  damage(state: State, ctx: Ctx, enemy: Enemy, hit: EnemyHit): EnemyHitResult;
}

/** S7, src/sim/cards/: XP, levels, the hand queue, building a hand, the four tools, fallbacks. */
export interface CardsModule {
  init(state: State, ctx: Ctx): void;
  /** Step 13 and the gate: open the oldest queued hand (draw it, store the draw, set the overlay). */
  openHand(state: State, ctx: Ctx): void;
  /** Step 0: an input while a hand is open. */
  overlayInput(state: State, ctx: Ctx, input: InputEvent): void;
  /** For the field, the boss and Skip: add experience; each threshold crossed raises the level and queues a hand. */
  gainXp(state: State, ctx: Ctx, amount: number, source: string): void;
  /** For the boss's payout: the experience the rider needs for his next level, as it stands. */
  xpForNextLevel(state: State, ctx: Ctx): number;
  /** For the chests: the carried items that may take a rank now (not at rank_cap, not closed), in slot order. */
  legalRanks(state: State, ctx: Ctx): DataId[];
  /** For the chests: give an item (a new one at rank 1, or one rank more); then weapons.rebuild. */
  grant(state: State, ctx: Ctx, item: DataId): void;
}

/** S8, src/sim/chests/: chest count, recipes, the choice, the rank preview, Collect, the unopened chest at Clear. */
export interface ChestsModule {
  init(state: State, ctx: Ctx): void;
  /** Step 13 and the gate: open the oldest touched chest (draw it, store the draws, set the overlay). */
  open(state: State, ctx: Ctx, chestId: number): void;
  /** Step 0: an input while a chest is open. */
  overlayInput(state: State, ctx: Ctx, input: InputEvent): void;
  /** For the enemies and the boss: a chest drops on the ground, with its base gold fixed. */
  drop(state: State, ctx: Ctx, pos: Vec, source: GroundChest['source']): GroundChest;
  /** For the field at Clear: pay the base gold of every chest never opened (exact-rules D9). Gives the gold paid. */
  payUnopened(state: State, ctx: Ctx): number;
}

/** The registry: every module by its folder's name. */
export interface Modules {
  rider: RiderModule;
  field: FieldModule;
  weapons: WeaponsModule;
  enemies: EnemiesModule;
  director: DirectorModule;
  boss: BossModule;
  cards: CardsModule;
  chests: ChestsModule;
}

/** The folders of the modules, in the order their `init` runs. */
export const MODULE_NAMES = ['rider', 'field', 'weapons', 'enemies', 'director', 'boss', 'cards', 'chests'] as const satisfies readonly (keyof Modules)[];
