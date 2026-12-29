// The module interfaces, the context and the registry (work/PHASE-1-MAP.md, 3.1).
//
// A module is one object of its interface, exported from src/sim/<folder>/index.ts. It imports only
// src/sim/contract/, src/data/ and src/core/rng.ts, never another module's folder: what it needs of another
// module it calls through ctx.modules. Every function takes (state, ctx, ...). A step function changes the
// state in place and returns nothing.
//
// Revision 1 (Dec 2, 2026) added five calls: weapons.block, weapons.freeze, enemies.push, boss.rest and
// field.hitProp; and state.departed, the record of the bodies that left on the last tick. Each is an OPTIONAL member (`name?(...)`), so that a module merged before the revision still
// builds: call it as `ctx.modules.weapons.block?.(state, ctx, hit)`. The stubs hold every one. When each
// owner has filled his own, one line of the lead makes them required.
import type { Stream } from '../../core/rng';
import type { SimData } from './data';
import type { SimEventBody } from './events';
import type { InputEvent } from './inputs';
import type { PlanDraw, RuleStream } from './streams';
import type { Barrier, BarrierLowerHow, BarrierWhat, CheckpointWhy, ChestSource, DamageClass, DataId, EndRoute, Enemy, EnemyForm, FieldGate, GroundChest, HazardShape, Json, RiderCarry, RiseSource, Solid, SolidShape, State, Tick, Vec, WeaponShape } from './types';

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
  /**
   * O199: the place the hit came from, on the state's ground, where its maker knows one: the body's place
   * for a touch, hitPlace(shape, x, y) of hits.ts for a mark or a shot. The rider sends it on as the event
   * riderHit's `pos`, a pair of its own, and reads it for nothing else. Absent = no place is named.
   */
  pos?: Vec;
}

export interface RiderHitResult {
  /** False when a safety window or the contact interval turned it away. */
  landed: boolean;
  /** The health taken. */
  taken: number;
  /** True when the riders' "model's way" waived it by a draw (ruling O10; only with RunStart.modelWay on). */
  waived: boolean;
  /**
   * The block's word (the lead's rulings of Dec 10, 2026, 9:50 and 9:53 AM MT, on the integration's finding
   * of 9:21 AM MT; BALANCE-weapons.md l.572: "a charged shield turns the next hit that would remove rider
   * health into 0"; ENEMIES-behaviours.md l.246: "stopped at first wall or rider impact"): true when
   * weapons.block turned this hit. The block turns the hit into 0; it does not undo the impact. Nothing
   * else of the answer moves by it: `landed` is false, `taken` 0 and `waived` false, and of the state no
   * health, no count of a landed hit and no riderHit event (revision 1; BALANCE-build.md l.41).
   * The clocks (the lead's ruling of Dec 10, 2026, 11:02 AM MT, row O2720; ENEMIES-behaviours.md l.27):
   * "A hit that the shield turns into 0 is a landed hit of 0. It starts safety_after_hit_s and
   * contact_damage_interval_s, both rider-wide, exactly as the hit it stopped would have": the safety by
   * any blocked hit, the touch's interval by a blocked touch. A hit inside that safety takes no health
   * and so asks no charge.
   * Who says it: the rider, on the one answer of a hit, behind `hurt` and behind its own step 10.
   * Who reads it: the rider's step 10 (takeHits), which spends a hazard of one hit (`Hazard.once`) on it
   * as on a landed hit, and with it the marks of its cast after it (the ruling of 9:53 AM MT, (b);
   * ENEMIES-behaviours.md l.257: "The fan deals one Hit maximum to the rider, not one per ray"); a caller
   * of `hurt` may read it for a blow of its own. A touch is no hazard: its body stands.
   * Absent when the block turned nothing (a hit that landed, one a safety or the model's way turned, one
   * that met a rider no hit hurts): never false.
   */
  blocked?: true;
}

/**
 * Contract 2: what a hit is to a frontal guard (game-plan/ENEMIES-behaviours.md l.163: "eligible direct
 * frontal damage"; "area hits ... bypass guard").
 *  - `direct`: a cut, a thrust, a shot or a body of a weapon that strikes the foe itself.
 *  - `area`: a hit of the weapon kinds burst and field (BALANCE-weapons.md l.48 to l.58), the burst or field
 *    part of a weapon of two kinds, a keg's blast.
 *  - `status`: a tick of a status (Bleed, Burn, Rot and the like).
 */
export type HitKind = 'direct' | 'area' | 'status';

/** A hit of a weapon on an enemy. */
export interface EnemyHit {
  enemyId: number;
  /** Impact spark bearing in radians for projectiles and snare snaps. */
  arrowWay?: number;
  /** Launch form if the weapon changed before contact. */
  castForm?: WeaponShape['form'];
  /** The damage after the build's stat order; the enemies and the boss apply what is theirs (an open boss). */
  amount: number;
  /**
   * The weapon that dealt it. Contract 3 (H13; ENEMIES-behaviours.md l.283, l.305): a hit no weapon of the
   * rider dealt (the Sapper's blast, the Dead Fuse) says `source: 'enemy'` and is credited to no weapon; the
   * event enemyHit then carries `source: 'enemy'` too.
   * Contract 3B: it may be null for such a hit, as `kill` takes a null: no weapon dealt it. A sender that
   * still writes the dealing body's own data id (contract 3's way) stays right; `source` is what says it.
   */
  weapon: DataId | null;
  source?: 'enemy';
  crit: boolean;
  /**
   * Contract 2: true when Smite acted on this hit: the weapon's row marks it and the body is one Smite acts
   * on (BALANCE-build.md l.45 and l.89), so the bonus is in `amount`. The weapons set it; whoever lands the
   * hit (enemies.damage, boss.damage) copies it to the event enemyHit. Absent when Smite did not act.
   * PICK (BALANCE-build.md l.89, "Normal hits on ordinary foes"; GAME-PLAN-settings.md l.38, "Smite hits"):
   * a hit that the row marks on a body Smite does not act on is no Smite hit and carries no flag.
   */
  smite?: boolean;
  /**
   * Contract 3A2 (W4; BALANCE-build.md l.88; C's ask of Dec 3, 2026, 4:23 AM MT, the lead's order of
   * 5:17 AM MT): true when this hit spent a Shock that stood on the body, so the Shock's bonus is in
   * `amount`. The weapons set it, as they set `smite`; whoever lands the hit (enemies.damage, boss.damage)
   * copies it to the event enemyHit, which has carried `shockSpent?: true` since contract 3. Absent when no
   * Shock was spent: never false.
   */
  shockSpent?: true;
  /**
   * Contract 2: the place this hit comes from, on the state's ground (l.163: "the attack origin or incoming
   * projectile"). For a body of a weapon that flies or turns on its own (an arrow, a hatchet, a falcon, the
   * Flail's ball): that body's place at the hit. For a cut or a thrust made from the knight: the knight's
   * place. Absent for a strike with no place on the ground (a bolt from the sky, a curse). Whoever lands the
   * hit reads it only through hitOrigin and hitGuarded (hits.ts). The same place is the one a push of this
   * hit comes from (enemies.pushShare, its `from`).
   */
  from?: Vec;
  /**
   * Contract 2: the hit's kind. Absent on a hit made before contract 2: such a hit is read as it was, a
   * direct hit from where the knight stands (hits.ts), so no run moves until its sender fills it. A sender
   * that fills `from` or `pierces` fills `kind` too.
   */
  kind?: HitKind;
  /**
   * Contract 2: true when the weapon's pierce count at this hit is 1 or more, or all (l.163: "weapons
   * flagged as piercing bypass guard"), whatever gave it. Absent when it does not pierce.
   * PICK (the lead's, Dec 2, 2026, 10:47 PM MT; the manager's Part 1 point 1 leaves it to the build): a pierce
   * that a relic adds counts.
   */
  pierces?: boolean;
}

export interface EnemyHitResult {
  dealt: number;
  killed: boolean;
}

/**
 * A blow that is told and not yet laid: one answer of `EnemiesModule.toldBlows`, the very hazard the strike
 * will lay when its tell ends, said before it stands in `state.hazards`.
 */
export interface ToldBlow {
  /** The id of the body whose card it is: the very number `Hazard.ownerId` of its strike's hazard will hold. */
  ownerId: number;
  /**
   * The very shape that hazard will be laid with (`Hazard.shape` on its first live tick), by the origin and
   * the bearing the tell locked. Two are wider than the hazard's shape after the move of that tick (the
   * enemies' word of Dec 7, 2026, 7:38 PM MT): a LANE (the Cut-in) is the card's whole lane as it is laid,
   * which the travel trims to the box behind the body on the same tick; a SHOT is the whole ground one
   * ray's shot crosses from its release to the end of its travel.
   */
  shape: HazardShape;
  /** The very `Hazard.liveAt` that hazard will be laid with: the tick the tell ends. */
  liveAt: Tick;
  /** The very `Hazard.endAt` that hazard will be laid with: it hurts from `liveAt` up to and not on `endAt`. */
  endAt: Tick;
}

/** What the director or the boss asks of the enemies module. */
export interface SpawnRequest {
  /** The catalogue's id of the body (`enemy_la1_boar_raider`), never its shown name (revision 1). */
  body: DataId;
  form: EnemyForm;
  pos: Vec;
  /** Health is the body's own times this (growth, the cap's toughness). */
  hpMult: number;
  /** For an elite that returns with its health (LR4): the health it left with; null for a full body. */
  hp: number | null;
  /** The slot of the minute plan or of the elite list it fills; -1 when none. */
  slot: number;
  /**
   * Contract 3 (E1; ENEMIES-behaviours.md l.117): the way the body rides in from its edge, a unit vector.
   * The director writes it; the enemies read it at the spawn. Absent = none, as before.
   */
  heading?: Vec;
  /**
   * Contract 3 (E2; ENEMIES-behaviours.md l.343, l.366, l.369): the id of the body that summoned this one;
   * the enemies copy it to Enemy.parent. Absent = none.
   */
  parent?: number;
  /**
   * The word of each body (E16; the lead's order of Dec 7, 2026, 9:35 AM MT; ENEMIES-behaviours.md l.717 to
   * l.719: the tougher forms from level 6 on arrive by the clock, one learned role at a time beside plain
   * ones): true when the body is asked for in its tougher form. Who asks writes it (the director; the
   * enemies on their own spawn of a tougher parent's child); the enemies read it at the spawn and copy it
   * to Enemy.tougher. Absent = plain, as every asking before it. Never `false`: plain is the word's
   * absence, so that plain has one spelling. The enemies' rule says which bodies take it; an asking for
   * any other body leaves it out.
   */
  tougher?: true;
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
  /**
   * A gem; and its one word, `flies` (the bosses' builder's ask of Dec 11, 2026, 12:04 AM MT, for the
   * keeper's row O2979; game-plan/BALANCE.md l.369, a middle boss's experience is "paid as one shower of
   * gems that all fly to him").
   * `flies` true: the field pulls the gem to the rider from the tick it is laid, wherever it lies, in view
   * or out of it, as the Rallying Horn pulls a gem in view (game-plan/BALANCE-build.md l.123: "Pull every
   * visible floor XP gem to the rider, including merged gems. Pick them up as ordinary XP on arrival"). It
   * is credited on arrival as any gem, at step 9, through cards.gainXp (game-plan/GAME-PLAN-exact-rules.md,
   * B1: "Apply XP when collected"), never on the tick it is laid by the word alone.
   * Absent: the gem lies where it is laid, as every gem before the word. Never `false`: lying is the
   * word's absence, so that it has one spelling.
   * Written by whoever places the gem (FieldModule.place). Honoured by the field. A field that does not
   * read the word lays the gem as any gem: no experience is lost, the knight rides to it.
   * How the field remembers which gems fly is its own, in its own part of the state; the state's Gem gains
   * no word by this. Only a gem says it: a coin and a pickup have no such key.
   * To undo: the key and the clause; whoever wrote it places a gem that lies.
   */
  | { kind: 'gem'; pos: Vec; xp: number; flies?: true }
  | { kind: 'coin'; pos: Vec; gold: number; line: string }
  | { kind: 'pickup'; pos: Vec; pickup: string; amount: number };

/**
 * Contract 3 (R12; kit/addenda/008-a-boss-over-the-knight.md, rules 1 to 4): the way the soft shove takes a
 * knight who does not steer out of a body. `x`, `y` a unit vector; `at` the place his circle is first clear
 * of the body; `far` the length of that way in L.
 */
export interface ShoveWay {
  x: number;
  y: number;
  at: Vec;
  far: number;
}

/**
 * Contract 3A5 (B's ask, B WAY OUT, the lead's order of Dec 3, 2026, 7:41 AM MT; ENEMIES-behaviours.md l.39,
 * "Keep a way out"; LEAD-RULINGS.md, LR458 and LR471 (1)): a damage shape as a hand lays it before it starts
 * an attack: where it lies, the tick it first hurts and the tick it ends. It hurts on every tick from `from`
 * and before `to`.
 * PICK (the lead's order leaves it open, "if the contract may import no type from a module's folder, lay the
 * types in the contract"; this file's head, "never another module's folder"): the four types of the way out
 * are laid here, word for word B's of src/sim/rider/way-out.ts (agent/rider-field 2806a947), and the rider
 * reads them from here. B's `Laid` is `LaidShape` here, beside LaidStatus a word of its own; the fields are
 * the same, so B's own type fits until he turns his import. To undo: nothing.
 */
export interface LaidShape {
  /** A shape with a hole among them (O1300, step two): a hazard's shape goes in as it is, and the way out reads the hole. */
  shape: HazardShape;
  from: Tick;
  to: Tick;
}

/**
 * Contract 3A5: a way out. `place` the middle of the clear disk, `at` the tick the knight's pivot comes to
 * it, `still` true where he need not move for it.
 */
export interface WayOut {
  place: Vec;
  at: Tick;
  still: boolean;
}

/**
 * Contract 3A5: how a start that asked the way out went, as its hand tells it. 'begun': a way out was found
 * and the attack began. 'cancelled': none, and it was given up. 'begunWithNone': none, and it began all the
 * same. 'delayed': none yet, and the attack waits; told at most once for a start, beside its end.
 */
export const WAY_OUT_OUTCOMES = ['begun', 'delayed', 'cancelled', 'begunWithNone'] as const;
export type WayOutOutcome = (typeof WAY_OUT_OUTCOMES)[number];

/**
 * Contract 3 (S1): what field.raise is told of a barrier. `shape` as a solid's; `until` the tick the field
 * takes it off (in step 15); `owner`, `ownerId`, `passUntilClear`, `stopsShots` and `what` as Barrier has
 * them. The tick of the raise (Barrier.from) is the field's to write, not the asker's.
 */
export interface BarrierAsk {
  shape: SolidShape;
  until: Tick;
  owner: Barrier['owner'];
  ownerId?: number;
  passUntilClear?: boolean;
  stopsShots?: boolean;
  /** T49: what it is, a word of BARRIER_WHATS (types.ts); the field copies it onto the barrier. Absent: unsaid. */
  what?: BarrierWhat;
}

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

/**
 * O158: A RIDE TAKEN UP FROM THE STORE LAYS ITS FIELD ANEW (game-plan/GAME-PLAN-exact-rules.md l.125, H4;
 * l.119, H1; l.225, J19; the lead's ruling of Dec 7, 2026, 3:22 AM MT, work/INTEGRATION.md "O158, the row for
 * the mapper"; his order ct127 of Dec 12, 2026, 5:46 PM MT). One optional door, the same on every module of
 * the registry: the interface of each module extends this one.
 */
export interface Resumable {
  /**
   * Called by `resumeRide` of the loop (src/sim/loop/sim.ts) and by no one else: once for a take-up from
   * the store, after the loop has refused another data set and guarded an open decision anew, before the
   * first step, in the order of MODULE_NAMES; a module without it is passed over. Not called by `resumeSim`
   * (the tests, the bed, the tools, a return in one sitting), not by `createSim`, and not for a run that
   * is over.
   * WHAT A MODULE DOES HERE: it lays anew what H4 says is not restored as saved, in its own keys alone, and
   * leaves every other word as it was saved. By the row: the enemies with the director move every body to
   * the director's own spawn place at the screen's edge, body after body in id order, its id, kind and
   * health kept, its strike, a status and a knock on it dropped, and a warned event begins its warning
   * again whole; the boss makes the fight anew at its full warning, the boss at full health and the
   * opening phase; the boss roles and the lords let their helpers, marks and calling cards go with the
   * fight; the weapons drop every shape under way and a pool that lingers, a cooldown that was running
   * standing as saved.
   * THE RULES OF THE DOOR: it reads and writes the state it is given and nothing else. It may draw from the
   * kept streams (`ctx.stream`), which stand where the save left them, so that one save gives one field:
   * the same save taken up twice gives the same state. It may send events, which leave with the report of
   * the first step. It runs no tick and asks no checkpoint. A later module finds the earlier ones already
   * laid anew (the order of MODULE_NAMES) and asks them through their doors as on any tick.
   * Optional: no stub; absent = the module lays nothing anew. No state field, no event and no hashed key by
   * the word alone, and no stored ride moves by it: none takes a save up through `resumeRide`.
   */
  resumed?(state: State, ctx: Ctx): void;
}

/** S2, src/sim/rider/: steering to motion, facing, health, hurt, safety windows, armour, healing, death, the revive. */
export interface RiderModule extends Resumable {
  /** At tick 0, after makeState: the rider's start from the data and the start's ranks. */
  init(state: State, ctx: Ctx): void;
  /** Step 1: take a `steer` input. */
  steer(state: State, ctx: Ctx, input: InputEvent & { type: 'steer' }): void;
  /**
   * Step 5: steering to speed and facing; writes rider.prev, rider.pos and the view's centre. Revision 1
   * (ruled Dec 2, 2026): while state.boss.ring is locked the rider is held inside it HERE, by this move.
   */
  move(state: State, ctx: Ctx): void;
  /**
   * Step 10: enemy damage to the rider. Tests every live hazard (the swept test for a capsule) and every
   * enemy with `contact` against the rider and lands what touches through `hurt`.
   * Contract 3, words (H12; ENEMIES-lords.md l.34): a landed hit of a lord holds the rider safe from every
   * damaging source for lord_hit_grace_s in place of safety_after_hit_s; the rider reads the setting when
   * the hit's owner is a lord (a body of form 'boss' with hpClass 'Lord').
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
  /**
   * For the cards and the chests, where a grant lands: the build changed; rider.maxHp follows
   * build.derived.maxHp now and health rises by the same amount, without overflow (BALANCE-build.md l.40).
   * A rider at zero health or under gains nothing (ruling O11).
   */
  follow(state: State, ctx: Ctx): void;
  /** For the loop: the reward overlays have closed and live play goes on (overlay_safety_s; none after Pause). */
  rewardsClosed(state: State, ctx: Ctx): void;
  /**
   * For the loop, while the run is settling (after Clear): the camera's step alone, once in every tick of the
   * fly-in, before `field.settle`. It writes the view (state.view.x, y, zoom), the rider's own camera
   * state and rider.prev (laid on rider.pos: he is not stepped in the settling, so a picture between two
   * ticks finds him where he stands; the scene's finding and the lead's order of Dec 4, 2026, 12:23 AM MT)
   * and nothing else: it moves no body, reads no input and draws no random number. The lead's ruling of
   * Dec 2, 2026, 9:11 PM MT (the manager's point 6): the camera's way back from a ring starts however the
   * fight ends and must move, not stand, so its ease runs in the settling too. Optional: a rider that has
   * none leaves the view where step 5 left it.
   */
  settleCamera?(state: State, ctx: Ctx): void;
  /**
   * Contract 3 (R2; STORES.md l.184, l.621, l.630, l.645, l.655; exact-rules G2), for the app's doorway and
   * the rider's own prompt: the one rise routine, told what pays it. The rise is the same for both:
   * 'revive' takes one of rider.reviveLeft; 'extraTry' sets run.extraTryUsed true before the rise and leaves
   * reviveLeft. It adds one to stats.rises, writes rider.reviveSafetyUntil and sends `revived` with the
   * source. Optional until the rider fills it.
   */
  rise?(state: State, ctx: Ctx, source: RiseSource): void;
  /**
   * Contract 3 (R12; kit/addenda/008-a-boss-over-the-knight.md, rule 3), for the boss's way-out check: the
   * way the soft shove takes a knight at `from` (his own place where not given) who does not steer, out of
   * `body`. null where he is over the body and neither side is free; `far` 0 and `at` equal to `from` where
   * he is not over it. It reads the state and writes nothing, and draws no random number. Optional: a rider
   * that has none is read guarded, `ctx.modules.rider.shoveWay?.(...)`.
   */
  shoveWay?(state: State, ctx: Ctx, body: Enemy, from?: Vec): ShoveWay | null;
  /**
   * Contract 3A5 (B WAY OUT; ENEMIES-behaviours.md l.39; LR458, LR471 (1)), for a hand of the enemies, the
   * elites or the boss that would start an attack: the damage shapes of its card, with their first and last
   * tick, laid over the hazards that stand and the solids; the answer is the knight's way out, or null where
   * he has none. One pure function of the state: it writes nothing, draws no random number and tells no
   * event. Optional: a rider that has none is read guarded, `ctx.modules.rider.wayOut?.(...)`, and a hand
   * that gets `undefined` goes on as it did before the call was there.
   * PICK (the lead's, of Dec 3, 2026, 10:48 PM MT; game-plan/boss-cards/LA7-gloaming-glade.md l.82, which
   * says nothing of an attack begun while he is carried: the reading is null): while `state.rider.carry`
   * stands the answer is null. No way out is answered for a knight who is carried, so no strike is formed on
   * him; the asker asks again when the carry has ended. To undo: answer for a knight at `carry.to` whose
   * travel starts at `carry.at`.
   */
  wayOut?(state: State, ctx: Ctx, laid: readonly LaidShape[]): WayOut | null;
  /**
   * Contract 3A5 (B WAY OUT; the capture's asks of Dec 3, 2026, 7:20 and 7:30 AM MT), the one teller: a hand
   * tells how a start that asked `wayOut` went. Each start tells exactly one end, once ('begun', 'cancelled'
   * or 'begunWithNone'), and beside it at most once 'delayed'. The rider counts it in its own bag
   * (state.rider.own), plain data that a save and a replay hold; no event is sent and no rule reads the
   * count. It takes no ctx (B's signature). Optional, read guarded as `wayOut`.
   */
  tellWayOut?(state: State, outcome: WayOutOutcome): void;
  /**
   * Contract 4, THE DOOR THAT MOVES THE KNIGHT (OWED O885; types.ts, RiderCarry and Rider.carry;
   * game-plan/boss-cards/LA7-gloaming-glade.md l.82, l.84), the probe: true when the rider would take this
   * ask. It answers only what is the rider's own (the lead's ruling of Dec 3, 2026, 10:34 PM MT): false where
   * he is at zero health or under, where a carry stands, or where `to` is a place his own move of step 5
   * would not leave him at, by his body's circle: in a solid of the field or a wall of the map, or outside a
   * locked ring. THE DOOR READS NO MARK and no body: the check of the card's l.84 ("if any mark is live or
   * showing there, or would go live inside his 0.4 s grace") is the ASKER's, made by its own reader over the
   * larger of his body's circle and his hurt circle at `to`, at the forming and again at the entry; a body
   * over `to` is the asker's to keep clear. A pure function: it writes nothing, draws no random number and
   * tells no event. Optional: a rider that has none is read guarded, `ctx.modules.rider.carryFree?.(...)`,
   * and an asker that gets `undefined` moves nobody (the card's arch wilts).
   */
  carryFree?(state: State, ctx: Ctx, ask: RiderCarry): boolean;
  /**
   * Contract 4 (OWED O885), the door itself, for a boss's role in step 6 (boss.move) on the tick its card
   * finds the knight where the card carries him from: it asks `carryFree` itself and, on true alone, writes
   * `rider.carry` (the ask and `from`, his place) and holds `rider.safetyUntil` at `ask.safeUntil` or later;
   * the answer is carryFree's. On false nothing is written and the asker does its plain (l.84: "the near
   * arch wilts shut in front of him ... and he simply rides on"). What the rider owes while it stands: in
   * step 5 nothing of his steering runs (the rider's agent's words of 10:42 PM MT): it writes `prev` = `pos`
   * (`from`) and no more, so his heading, his speed, `vel` and his facing stand as they were at the ask and
   * no riderMoved, riderTurned or riderBumped comes of the wait; `rider.steer` is taken in step 1 as ever
   * and first read by the step after he comes out. On the first tick at or past `at` it writes
   * `pos` = `to` AND `prev` = `to` (the swept tests and the drawing between two states read `prev`: no hit
   * and no picture sweeps the leap), the view's centre and the rear hoof point as its move writes them, and
   * takes the key off. A stored ride records nothing new: the carry is made by the rules from the state
   * alone, with no random draw, so the same inputs make it again. Optional, read guarded as `carryFree`.
   */
  carry?(state: State, ctx: Ctx, ask: RiderCarry): boolean;
}

/** S9, src/sim/field/: the things on the ground, collection, gold credit, settlement, the results receipt. */
export interface FieldModule extends Resumable {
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
  /**
   * For any module: credit gold at once to a gold line of the plan. The amount is RAW: the field alone
   * multiplies by build.derived.goldMult, once (revision 1 writes the ruled reading down).
   */
  addGold(state: State, ctx: Ctx, amount: number, line: string): void;
  /** For the rider and the loop: end the run by a route other than Clear; settle and set the phase. */
  endRun(state: State, ctx: Ctx, route: Exclude<EndRoute, 'clear'>): void;
  /**
   * Revision 1, for the weapons: a weapon's hit reached a breakable prop (by its id in state.field.props; the
   * weapon tests its own shape against the prop's pos and radius). Breaks it as the rider's touch does and
   * gives true; false when there is no such prop. `by` is the weapon's data id.
   */
  hitProp?(state: State, ctx: Ctx, propId: number, by: DataId): boolean;
  /**
   * Contract 2: make state.field.solids again for the view as it stands (README.md, "The solids"): every
   * solid of the level any part of which lies in the view's rectangle grown by solidsReach(data) on each
   * side, in id order. A pure function of the level's seed and the place: it draws from no kept stream and
   * reads no clock, so the same place gives the same solids on every tick and in every replay. The field
   * calls it itself in init, in cleanUp (step 15) and in settle; the loop calls it when it takes an input
   * `view` at the gate, where no step of the field runs.
   * PICK (the lead's order of Dec 2, 2026, 9:45 PM MT asks in which step and names none): step 15 and not
   * step 3, because the view moves in step 5: the list the scene draws and the next tick reads is then in
   * step with the view. To undo: the field calls it elsewhere; the contract holds no other line on it.
   */
  solidsWindow?(state: State, ctx: Ctx): void;
  /**
   * Contract 2 (B's frame of Dec 2, 2026, 10:06 PM MT), for a reader who needs more than the window: every
   * solid of the level whose shape comes within `reach` L of `pos`, in id order, outside the window too.
   * Pure: it reads the level's seed and the place, writes nothing and draws nothing. For a body that stands
   * farther out than the window reaches (an elite on its way back), a rider's look ahead.
   */
  solidsNear?(state: State, ctx: Ctx, pos: Vec, reach: number): Solid[];
  /**
   * The gate's rev (the lead's order of Dec 4, 2026, 12:18 AM MT; BALANCE-feel.md l.307): the escape gates
   * of the level whose middle lies within `reach` L of `pos`, in the field's authoring order (FieldGate of
   * types.ts says what the field owes of each). None on an Open Field. Pure: it reads the level and the
   * place, writes nothing and draws nothing, and gives the same list for the same ask. Absent = a field
   * that lays no gate; a reader asks through gatesNear of ground.ts and never by the module's own files.
   */
  gatesNear?(state: State, ctx: Ctx, pos: Vec, reach: number): readonly FieldGate[];
  /**
   * Contract 2 (B's frame), for whoever puts a thing on the ground (a chest's drop, an event's place, a
   * spawn, the field's own breakables and pickups): the place nearest to `pos` where a circle of `radius`
   * lies clear of every solid by the field's pad; `pos` itself (a new point, equal) when it is clear. Pure.
   * `radius` is the body's own radius, whatever its size (a giant's and a boss's body is wider than an
   * elite's, a lord's wider still: BALANCE-feel.md l.495 to l.501), or the thing's own for a chest or a mark;
   * the caller adds nothing to it. The pad is the field's (the plan's l.324 names none) and is added to the
   * radius inside, so that no body is born in a solid or against one (ENEMIES-behaviours.md l.29).
   * A map's wall aside (the lead's yes of Dec 4, 2026, 9:53 PM MT; the field's own words, src/sim/field/
   * solids.ts, freePlace): on a walled map the thing is held whole inside the walls, its edge at the
   * wall's face at the nearest, with no clear of the wall: the pad is not read for a map's wall.
   */
  freePlace?(state: State, ctx: Ctx, pos: Vec, radius: number): Vec;
  /**
   * Contract 3B (J's ask for addendum 012, rule 10, "moved straight toward the ring's middle to the first
   * place where one may"; the lead's order of Dec 3, 2026, 10:12 AM MT; B's words of 10:16 AM MT): the first
   * place from `pos` along the way (wx, wy), never back, where a circle of `radius` lies clear of every
   * solid; `pos` itself (a new point, equal) when it is clear already. (wx, wy) is a UNIT way; a way of
   * zero gives `pos` back unmoved. The clear is freePlace's own (the field's pad, added to the radius
   * inside), so a place it gives is one freePlace leaves as it is. It reads the laid solids and the live
   * barriers within one cell's side of `pos`, and NO wall, a map's or a ring's: its caller holds the place
   * to those. Pure: it writes nothing and draws nothing.
   */
  freePlaceAlong?(state: State, ctx: Ctx, pos: Vec, radius: number, wx: number, wy: number): Vec;
  /**
   * Contract 3 (S1; ENEMIES-behaviours.md l.510, l.562, l.564; ENEMIES-elites.md l.242, l.253;
   * ENEMIES-bosses.md l.444; ENEMIES-lords.md l.87), for the enemies, the boss and the director: lay a solid
   * for a time, which blocks and never hurts (a Barrier of state.field.barriers), and give its id. At the
   * raise the field moves the gems, coins, pickups, props and the chests not yet opened under it to the
   * nearest free place, and with `passUntilClear` notes who overlaps it (Barrier.passing). The field takes it
   * off at `until` in step 15. solidsOf(state) and field.solidsNear give the laid solids and the live barriers alike.
   * T49: the field copies the ask's `what` onto the barrier and writes the tick of the raise (Barrier.from).
   */
  raise?(state: State, ctx: Ctx, ask: BarrierAsk): number;
  /**
   * Contract 3 (S1): take a barrier off before its `until` (a drum broken). True when there was one of that id.
   * T49, the end's own word: in the tick the field takes a barrier off it sends ONE event barrierEnded for
   * it (barrierEnd of state.ts makes it): here with the owner's word `how` ('shattered' where it broke),
   * 'lowered' where the owner says none; 'spent' where the field takes one off at its `until` in step 15.
   * A barrier that stands sends nothing, and a lowering that finds none sends nothing.
   * R181 (types.ts, BARRIER_ENDS): the owner's word is the plan's word for that end. No word, 'lowered':
   * the barrier's own ending picture. 'shattered' ONLY where the plan says a break. 'sunk' where the plan
   * says a sinking. 'moved' where nothing ended: the owner raises the thing again in that tick, or carries it on with no solid.
   */
  lower?(state: State, ctx: Ctx, id: number, how?: BarrierLowerHow): boolean;
  /**
   * Contract 3 (kit/addenda/009-a-lords-ring.md, rules 2, 4 and 7; the lead's mail of Dec 3, 2026, 3:08 AM MT;
   * B's frame), for the lords' frame alone, at the tick a lord's ring locks, with the ring's centre (x, y)
   * and its outer edge `r`, in L: every solid prop of the level of which any part lies inside that circle
   * stops blocking for the rest of the level. The field keeps each cleared id with this tick in its own bag
   * (so a save and a replay hold it), stamps `Solid.clearedAt` on the entries of state.field.solids each
   * time it writes the window, and leaves the cleared out of field.solidsNear; solidsOf(state) leaves them
   * out too. It gives back what it cleared in this call, in id order, each with its `clearedAt`. A prop
   * whole outside the circle stays; a barrier, a wall, a pillar and a gate are no props of this rule. With
   * the frame's switch off it is not called.
   */
  clearSolids?(state: State, ctx: Ctx, x: number, y: number, r: number): Solid[];
}

/** S3, src/sim/weapons/: timers, aim, hit shapes, hits, statuses, the stat order, evolved forms, fusions, mutation. */
export interface WeaponsModule extends Resumable {
  /** At tick 0: the starter weapon into the build, then rebuild. */
  init(state: State, ctx: Ctx): void;
  /** Step 7: the weapons fire and hit, through enemies.damage. */
  fire(state: State, ctx: Ctx): void;
  /** Rebuild stats and keep the fraction spent on any cooldown changed by this award. */
  rebuild(state: State, ctx: Ctx, previousSlot?: { item: DataId; rank: number }): void;
  /** For the chests: the recipes ready now, in the order a chest shows them. */
  readyRecipes(state: State, ctx: Ctx): Recipe[];
  /** For the chests: make a ready recipe; then rebuild. */
  applyRecipe(state: State, ctx: Ctx, recipe: Recipe): void;
  /**
   * Revision 1, for the rider: may this hit be blocked (the Iron Bulwark)? Asked by rider.hurt after the
   * safety windows and the model's way and before armour, so only for a hit that would take health. True
   * spends what the block spends (a charge) and the hit takes nothing: no health, no timer, no count of a
   * landed hit, no riderHit event.
   */
  block?(state: State, ctx: Ctx, hit: RiderHit): boolean;
  /**
   * Revision 1, for the field: a Freeze that is no weapon's, on one body (the Stillwater Phial,
   * BALANCE-build.md l.125). It is the weapons' because the Freeze, its immunity, the elites' share and the
   * strongest-slow rule all stand in their status bag. `freezeS` is the nominal length in seconds before
   * the body's own share (phial_freeze_s): through the ordinary Freeze immunity, then starting it. A body
   * that never hard-freezes (a giant, a boss, a lord) takes instead the speed loss `hardSlow` for
   * `hardSlowS` seconds, on locomotion only, the strongest slow standing. `source` is the pickup's kind word.
   */
  freeze?(state: State, ctx: Ctx, enemyId: number, freezeS: number, hardSlow: number, hardSlowS: number, source: string): void;
  /**
   * R111 (kit/REQUESTS.md; the weapons' builder's row of Dec 4, 2026, 12:27 PM MT with the lords' builder's
   * yes; the manager's BUILD-57, point 5 (its question 4), work/manager/BUILD-57.md l.35: "Bleed and Burn
   * end on the lord at each gate"), for the lords (ENEMIES-lords.md l.38, "cancel every tell, strike, pool,
   * helper and old-phase damage over time on the lord"): every Bleed and every Burn that stands on this body ends now. No tick of them is paid after the
   * call, on this tick or later; the shared key `burning` goes with the Burn. Nothing else on the body
   * ends (Chill, a Freeze, Rot, Shock, a root, a slow, the Chain, a card's mark). It sends no event and
   * pays no tick. It may be called from inside enemies.damage or boss.damage, so from inside the weapons'
   * own step while their tick loop runs; a body that is gone or unknown is passed by. It is the weapons'
   * because the Bleed and the Burn stand in their status bag, which no other module reads (as `freeze`).
   * WHO CALLS IT: the lords' frame, twice (src/sim/boss/lords/frame.ts), as `ctx.modules.weapons.endDots?.(state, ctx, body.id)`: in its gate (gate()), and
   * at the take-up of a lord's fight (lordResumed(); row O158; the lead's pr279 of Dec 13, 2026, 3:39 AM MT), where a lord started anew carries no status of the
   * old fight. A second call changes nothing the first left. No other caller is opened by that word: a third is a new row. No state field, no event, no hashed key. Absent = nothing ends, as before.
   */
  endDots?(state: State, ctx: Ctx, enemyId: number): void;
  /**
   * The reader of a weapon's shape (the mapper's row O580; the lead's ruling of Dec 5, 2026, 4:39 AM MT: "a
   * READER behind a door of the contract ... you name ONE door's type in the contract (state and shape in;
   * is a hit box out), its module fills it, and the glamour's rule and the land rules read it in place of
   * their three guesses; no module of the rules imports another"): is this shape of state.shapes a box of
   * a rider's weapon that hits, as it stands in the list? True for a box that hits; a field that stands
   * between its beats stays true (the weapons' builder's word of Dec 5, 2026, 4:42 AM MT). False for a
   * picture that hits nothing, whatever its `phase` says (a mutation line's pushed path, flash and
   * searched circle; a thread of no width; a flight that hits nothing), and for a shape in its tell or
   * armed. It is the weapons' because only they know which of their shapes is a box. It reads and writes
   * nothing of the state, sends no event and draws from no stream; asked twice of one shape on one tick it
   * answers the same.
   * WHO ASKS IT: no module by this word. A rule that is not the weapons' asks `shapeHits(state, ctx,
   * shape)` of shapes.ts, the one way to it, which says what an absent door reads as (the PICK there).
   * Today: Fae Glamour's pop (src/sim/enemies/glamour.ts) and the land rules; a new asker needs no row,
   * a new reader of state.shapes does (types.ts, WeaponShape).
   */
  shapeHits?(state: State, shape: WeaponShape): boolean;
  /**
   * The Rot that stands on a body, for a hit that is no weapon's (the keeper's row O2883; the lead's
   * ruling ct76 of Dec 10, 2026, 5:07 PM MT; the rider and field builder's ask of 5:32 PM MT): the
   * strongest unexpired bonus of Rot on this body now, as game-plan/BALANCE-build.md l.90 says it ("All
   * non-scripted damage gains the strongest unexpired bonus ... The evolved Flail's larger weapon row
   * replaces the normal bonus, it does not add to it"): a share of extra damage taken, in the unit of
   * `status_rot_damage_taken`; 0 for a body with no Rot, and for a body gone or unknown. It is the
   * weapons' because the marks of Rot stand in their status bag, which no other module reads (as `freeze`
   * and `endDots`); `Enemy.shown` says that Rot stands and not how strong. It writes nothing of the state,
   * sends no event and draws from no stream; asked twice of one body on one tick it answers the same. The
   * door lays no bonus and no cap: the asker does (l.124, the Powder Keg: "Rot can amplify up to the same
   * listed HP cap").
   * WHO ASKS IT: the field, for the Powder Keg's hit alone, today, as
   * `ctx.modules.weapons.rot?.(state, ctx, enemy.id)`; a second asker is a new row. No state field, no
   * event, no hashed key. Absent = the asker's own stand-in, which the asker names as a PICK with its undo.
   */
  rot?(state: State, ctx: Ctx, enemyId: number): number;
}

/**
 * R89 (the lead's ruling of Dec 4, 2026, 4:50 AM MT: "the land's rule at a giant's inherited attack goes
 * through a SEAM OF THE CONTRACT ... a word by which a boss's body asks its land's rule at an inherited
 * attack's start and strike"; game-plan/ENEMIES-behaviours.md l.159, "If this body carries a land rule,
 * apply it to this attack as on its regular (LR74), including Fae Glamour for the Giant Gloam Hound
 * (LR55)"; ENEMIES-bosses.md l.612, the giants that carry one): how the land's rules answered a boss's body
 * whose inherited card is ready (EnemiesModule.landRuleStart). 'none': no rule took the tick, the body goes
 * on as ever. 'step': a rule took the body's place of the land and began a step that carries the body
 * (Fae Glamour's, l.595): the boss does nothing more with the body on this tick and asks `landRuleCarry`
 * from the next tick on. 'wait': a rule took the tick with no place (it waits for one): no card begins on
 * this tick and the body moves as ever.
 */
export const LAND_RULE_STARTS = ['none', 'wait', 'step'] as const;
export type LandRuleStart = (typeof LAND_RULE_STARTS)[number];

/**
 * R89: where and how a boss's body's inherited attack ended, as the land's rules are told of it
 * (EnemiesModule.landRuleEnded). The same four things a regular's hand tells of its own card's end.
 */
export interface LandRuleEnd {
  /**
   * The ground point the attack ended at: the stopped feet of a rush (the Giant Cut-in, the Giant Ram), the
   * tip of a standing cone (the Giant Hook, the Giant Shield Shove).
   */
  at: Vec;
  /** The attack's bearing as it was locked, a unit vector. */
  dir: Vec;
  /** The heading of the attack's card, as the plan writes it and the data's tables are read by it. */
  card: string;
  /** True for a rush that a solid or a root stopped short of its lane's end. */
  blocked: boolean;
}

/** S4, src/sim/enemies/: the regular bodies, their elite forms, the named elite, attack cards, contact, removal. */
export interface EnemiesModule extends Resumable {
  init(state: State, ctx: Ctx): void;
  /** Step 6: pursuit, tells, strikes made into hazards, shots advanced. Moves the bodies it owns. */
  move(state: State, ctx: Ctx): void;
  /** Step 15: the far removal, and taking the gone bodies and the spent hazards out of the lists. */
  cleanUp(state: State, ctx: Ctx): void;
  /** For the director and the boss (helpers): put a body on the field. */
  spawn(state: State, ctx: Ctx, request: SpawnRequest): Enemy;
  /**
   * For the weapons: a hit on any enemy. A body owned by the boss is passed on to boss.damage. Whichever of
   * the two lands the hit emits `enemyHit`, once; the weapons never do (revision 1). A hit on a gone body,
   * and a BLOW on an untargetable body, is turned away HERE, for the boss's bodies too: this is the one
   * place, and boss.damage is never asked for a gone body or by a blow on a body that is not to be hit.
   * A TICK OF A STATUS IS NO BLOW (`kind: 'status'`; the manager's BUILD-55, point 5, work/manager/
   * BUILD-55.md l.39 to l.43, which overturns the reading of ENEMIES-behaviours.md l.462 for a status
   * alone: "A BLEED OR A BURN PAYS EACH TICK AS IT COMES DUE, UNDER GROUND AS ABOVE IT"; BUILD-57, point 3,
   * BUILD-57.md l.20: "A TICK OF A BLEED OR A BURN PAYS ON A BODY WHEREVER THE PLAN DOES NOT CALL THAT BODY
   * INVULNERABLE, UNHITTABLE OR GONE"; BALANCE-build.md l.92, "Stop on death and expiry, not on an
   * out-of-view target"). So untargetable alone does not turn a tick away:
   *  - on a body of the enemies' that is no part (the Burrower under the soil) it lands, here, and a body
   *    it kills dies a true death where it is (BUILD-55 5 (b));
   *  - on a body of the boss's that is not to be hit, the answer is the boss's, by the state the body is in
   *    (BUILD-57 3 (a) and (b): it pays in the Marksman's unseen leap and on the Skylord out of the view; it
   *    is lost, the status's time running on, in the Gold-Thief's dive, on a boss's body leaving, and on a
   *    lord in its entrance, in a phase break, dying or under a card's own shield). Row R117 builds it
   *    (the lead's mail of Dec 4, 2026, 2:39 PM MT): the enemies hand such a tick on to boss.damage, which
   *    guards by its own state, so boss.damage MAY be asked for an untargetable body of its own by a tick,
   *    and by a tick alone. Until R117 stands the enemies turn it away, as built;
   *  - on a part outside the time its card makes it a target it answers nothing (BUILD-57 3 (c)), and on a
   *    part "A TICK IS DAMAGE AND NEVER A HIT" (BUILD-57, point 4, l.28): where a card counts hits or asks
   *    for a hit made from a place, a tick is none. The part's owner reads the hit's kind for it.
   * No new word: the hit's own `kind` is the whole of it, and a sender of a tick fills it.
   */
  damage(state: State, ctx: Ctx, hit: EnemyHit): EnemyHitResult;
  /**
   * For the weapons and the boss: kill a body: the kill count, its drop, an elite's chest, its on-kill
   * effects, `enemyKilled` with credit true and `helper` from the body's form, and its record in
   * state.departed (noteDeparture). A helper's kill counts in stats.kills (the run's raw kills) and pays no
   * XP, gold or chest (KillKind of types.ts). Revision 1:
   * the middle boss's chest is dropped by the boss (chests.drop(pos, 'boss')), not here.
   */
  kill(state: State, ctx: Ctx, enemyId: number, weapon: DataId | null): void;
  /** For the boss and the director: take a body off the field without a kill. Revision 1: noted in state.departed with credit false. */
  remove(state: State, ctx: Ctx, enemyId: number, how: RemoveHow): void;
  /**
   * Revision 1, for the rider (Rise again) and the weapons: push every live body whose centre is within
   * `radius` of `from` straight away from it by `distance` L, each reduced by the push rules of
   * BALANCE-build.md for its class and pose (none on a giant or a boss). Nothing moves in this call: the
   * push is left in enemy.status.push (SharedStatus) and the body's owner applies it at the top of its next
   * move, limited to legal space.
   */
  push?(state: State, ctx: Ctx, from: Vec, radius: number, distance: number): void;
  /**
   * After revision 1 (the lead's word of Dec 2, 2026, 8:01 PM MT): the share of a push this body takes on this
   * tick for its class and its pose, by the push rules of BALANCE-build.md l.102 to l.112 (the whole push on an
   * ordinary body, none on a giant or a boss). Reads only; moves nothing. The weapons' frame asks it for a
   * weapon's own push in place of elite_push_root_share, so that the table is read in one place, the enemies'.
   * PICK (BALANCE-build.md l.102): optional as every call added after the first contract, with ctx as every
   * call of a module has it, and the stub holds none (a share is a number of the game: no stub invents one);
   * a caller that finds none keeps its own reading.
   * Contract 2: `from` is the place the push comes from (the hit's EnemyHit.from, the knight's place for a
   * cut), for the cards that split the share by side (ENEMIES-elites.md l.46 and l.244: the guarded push from
   * the front, the recovery's from the flank or the rear). Optional: a caller that hands none is read as
   * before, and no card of Phase 1 reads it.
   */
  pushShare?(state: State, ctx: Ctx, enemy: Enemy, from?: Vec): number;
  /**
   * R89, the four calls by which a boss's body asks its land's rule at an inherited attack (LR74; see
   * LAND_RULE_STARTS). The boss calls them for a body it owns, where a regular's hand of the enemies asks
   * the same of its own card; the enemies' side fills them, each rule answering for the bodies that carry
   * it (a body that carries none is answered as if no rule stood); the boss imports nothing of
   * src/sim/enemies. All four are optional and the stub holds none: a caller that finds none goes on as
   * ever (the plain aim, no rule's start, no carry, no end told).
   * PICK (ENEMIES-behaviours.md l.159, "apply it to this attack as on its regular", names no moment; the
   * ruling names "start and strike"): the moments are the four a regular's own card has with a land rule,
   * so that a rule is written once for both: the aim and the start at the attack's start, the step between
   * the start and the tell, and the end of the strike. To undo: drop a call; no state is kept by them.
   *
   * landRuleAim: the land rules' say of the card's aim, asked where the body takes it and before its lane,
   * its place and its way out are asked. `card` is the card's heading as the plan writes it; `plain` the
   * body's own unit bearing. The answer is `plain` where no rule has a say, a unit bearing of a rule's own,
   * or null: the card does not begin on this tick.
   */
  landRuleAim?(state: State, ctx: Ctx, body: Enemy, card: string, plain: Vec): Vec | null;
  /**
   * R89: a land rule's start before the body's own, asked once the inherited card is ready to make its
   * attempt but for where the feet stand, the place and the way out ("test the fully formed copy's position
   * first, rather than requiring the original feet to be in range", ENEMIES-behaviours.md l.595). `ready`
   * reads the card's own When at `body.pos` as it stands when called and gives the shapes the card would
   * lay from there, or null where it would not begin; a rule may set `body.pos` for the call and sets it
   * back. The answer is one of LAND_RULE_STARTS.
   */
  landRuleStart?(state: State, ctx: Ctx, body: Enemy, ready: () => readonly LaidShape[] | null): LandRuleStart;
  /**
   * R89: true while a step that a rule began at `landRuleStart` carries the body, asked by the boss once a
   * tick for a body between its cards, from the tick after the 'step' answer: the rule moved the body on
   * this tick, the boss runs nothing of its own for it, and the body gives no touch ("During the step the
   * real carrier stays hittable, but causes no body touch", l.597). On the first tick it answers false the
   * body is the boss's again and its card is tried from where it stands, with its full tell ("immediately
   * run the full parent Wind-up from that actual origin", l.596).
   */
  landRuleCarry?(state: State, ctx: Ctx, body: Enemy): boolean;
  /**
   * R89: the body's inherited attack ended, said by the boss once for each completed attack where the
   * card's last strike is over (never for a cancelled one), as a regular's hand says its own card's end.
   * The rules that follow an attack's end lay their effect from it, under their own caps and placement
   * (ENEMIES-behaviours.md l.519, "Post-strike effects read the legal endpoint at the end of the parent
   * move, using actual clipped travel").
   */
  landRuleEnded?(state: State, ctx: Ctx, body: Enemy, end: LandRuleEnd): void;
  /**
   * The helpers a giant calls, told to the land's rule at their birth (the boss' builder's ask of Dec 9,
   * 2026, 5:55 PM MT, by the lead's bb15 of 4:26 PM MT; the keeper's row O2391;
   * game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, the Giant Marble Acolyte's Warcry Rally: "Called
   * Acolytes: they carry the land rule as their regular does", and l.220, "as do the files of the Acolytes
   * it calls"). Of the family of the four calls of R89 above, and for the same reason: the giant is the
   * boss's body, the rules live with the enemies. Said by the boss once a call, on the tick the helpers are
   * born and after the last of them is born: `body` is the giant, `born` the helpers of that call in the
   * order born, each in state.enemies already. A call that bears none tells nothing. What a rule makes of
   * them then (a file's word in a helper's `ai`) is the rule's: the boss writes no word of a rule and puts
   * each helper where its card's mark lets it enter, as before. Optional, and the stub holds none: a caller
   * that finds none goes on as ever.
   * PICK (LA8-dawnreach-terrace.md l.219 names that the called carry the rule and no moment at which the
   * rule learns of them): one telling for a call, after its last birth, so that a rule that sorts them
   * into files sees the whole call at once. To undo: drop the call; no state is kept by it.
   */
  landRuleCalled?(state: State, ctx: Ctx, body: Enemy, born: readonly Enemy[]): void;
  /** Preview the called Acolytes' ranks without spawning bodies or claiming formation slots. */
  acolyteMarks?(state: State, ctx: Ctx, entries: readonly Vec[], radius: number): Vec[];
  /**
   * R97 (kit/REQUESTS.md; the lead's order of Dec 4, 2026, 9:16 AM MT; the manager's BUILD-53, point 10 (b),
   * work/manager/BUILD-53.md l.60: "THE PROMISE IS OF THE BIRTH: the count told is the count born. What the
   * director lays between the tell and the birth may not break it (the told places counted as taken from
   * the tell, or its like; the way is the owners')"; point 10 at l.58, ENEMIES-elites.md l.21, "marking
   * only the exact count of circles that will actually spawn"), for the director: the count of bodies the
   * summons that stand have promised and not yet borne, one for each place a cast has told, from the tick of its tell to the tick of
   * its birth. The director holds that room under its caps: the room of an event that falls due and the
   * count at which the arrivals stop are lower by it. A promise is dropped, and the count falls on that
   * tick, when the body is born, when its caster is gone, and when the caster ends the cast itself. Reads
   * only; moves nothing and draws no number of a stream.
   * Optional as every call added after the first contract, with the state alone (it asks nothing of a
   * context); absent is 0: a module that summons nothing holds no word, and the stub holds none. The
   * director reads this word and no bag of a body's `ai`.
   */
  promisedBirths?(state: State): number;
  /**
   * The blows that are told and not yet laid (the lead's order of Dec 7, 2026, 7:19 PM MT, on his ruling of
   * 7:14 PM MT that the boss's way-out check counts a guard's blow to come from the first frame of its tell;
   * ENEMIES-behaviours.md l.37, "On its first frame lock the origin, facing vector and endpoint"; l.39,
   * "checking swept travel against solids and hazard start/end times, through the latest scheduled hit";
   * ENEMIES-bosses.md l.144, "Every tell leaves a way out the player can see"; l.485, "none may cut off the
   * rider's way out"), for the boss: one `ToldBlow` for each body of the enemies' (owner 'enemies', not gone, no part)
   * that on this tick stands in the tell of a card whose strike will lay a hurting hazard that is NOT in
   * `state.hazards` yet (a card that lays no mark in its tell: a regular's Hook, Cut-in, Shield Shove).
   * Each answer is the very hazard the strike will lay: its maker, its shape, its `liveAt` and its `endAt`.
   * THE CARDS IN IT, as the enemies name them (their word of Dec 7, 2026, 7:38 PM MT): the Hook, the Cut-in
   * and the Shield Shove (of a regular, a helper and an event's body); the Plunderer's Back Kick and the
   * Splitter's Shell Snap, of a body they lay no mark for; the Skirmisher's Single Bolt, the Fan Shot that
   * the elite of a Skirmisher's body plays, and the Toad's Acid Glob, of every tier (a shot is laid at its
   * release). A shot is ONE ENTRY A RAY, so one `ownerId` may stand more than once in the list. No hand's
   * card of the enemies' fails to say its shape. The hands of the enemies' folder elites/ say no entry
   * (every hurting hazard of theirs is laid in the phase 'tell': read by the enemies' builder, by a search
   * alone); the elite of a shooting body (the Fan Shot bodies, the elite venom toad's Acid Glob) is played
   * by the Skirmisher's hand and HAS entries (his word of 10:59 PM MT; his test holds the Fan Shot).
   * WHO IS NOT IN IT, with no entry and never an empty place in the list: a body that moves, strikes or
   * recovers; a body in the tell of a card that lays its mark (its hazard stands in `state.hazards` in the
   * phase 'tell' and is read there: an entry would count it twice); a tell that lays nothing that hurts (a
   * rally, a summon's cue). With no such body the answer is an empty list.
   * WHAT BEFALLS A BODY IN ITS TELL (ENEMIES-behaviours.md l.28; the lead's word of 7:20 PM MT):
   *  (a) "death cancels the tell and removes the mark": a body that dies in its tell has no entry from that
   *      step;
   *  (b) "Freeze on a regular or elite pauses the body and its clocks, including warning fill and attack
   *      poses": a body frozen in its tell KEEPS its entry, the shape by the locked origin and bearing,
   *      `liveAt` and `endAt` AS THE STRIKE WILL THEN BE LAID, the thaw counted in (the enemies' word of
   *      7:38 PM MT): the tell's end as it stands plus the held ticks still to come by `Enemy.stunUntil`,
   *      counted from after the enemies' move of the tick it is asked on (asked before that move a held
   *      body reads one tick early). It holds while no later hand moves `stunUntil`: a second hold makes
   *      the blow later than said, a hold cut short sooner. Why it matters: a reader that takes a frozen
   *      body's blow as live earlier than it can be refuses a way out that is open, one that takes it as
   *      live later than it will be passes a way that is shut. A STUN IS THE SAME HOLD (the enemies'
   *      word of 8:03 PM MT): with the enemies a stun and a Freeze are one clock, `Enemy.stunUntil`, so
   *      a body stunned in its tell is read as a frozen one, the held ticks still to come counted in;
   *  (c) "A normal flinch does not cancel or aim a strike", "Root stops a regular or elite's travel, not
   *      its tell": a flinch, a hit or a root changes no entry. A body pushed in its tell answers what
   *      the strike would lay from where it stands now, with the timers as they are now (the enemies:
   *      no push moves these bodies through such a tell).
   * Reads only: it writes nothing of the state, lays nothing, draws from no stream, and answers the same
   * asked twice on one tick. The boss asks it in its own step, after `enemies.move` of that tick, and
   * leaves out an entry whose `ownerId` is the fight's own body.
   * Optional as every call added after the first contract; absent is an empty list: a module with no such
   * card holds no word, and the stub holds none. The boss reads this word and no bag of a body's `ai`.
   */
  toldBlows?(state: State, ctx: Ctx): readonly ToldBlow[];
}

/** S5, src/sim/director/: the budget, the minute plan, caps, spawn places, elite slots, events. */
export interface DirectorModule extends Resumable {
  init(state: State, ctx: Ctx): void;
  /** Step 4: ordinary arrivals, and the elite and event arrivals that are due. */
  spawn(state: State, ctx: Ctx): void;
  /** For the boss: a warning starts; withdraw the live elites with their health (LR4). */
  withdrawElites(state: State, ctx: Ctx): void;
  /** For the boss: a middle boss is dead; waves go on and the held elites return. */
  resume(state: State, ctx: Ctx): void;
}

/** S6, src/sim/boss/: warning, field clearing, the ring, the bosses' loops, openings, helpers, payout, Clear. */
export interface BossModule extends Resumable {
  init(state: State, ctx: Ctx): void;
  /** Step 6: the warning's count, the boss's loop, its hazards. */
  move(state: State, ctx: Ctx): void;
  /** Step 14: the warning of state.due.bossWarning starts. Clears due.bossWarning, sets clock.held. */
  warning(state: State, ctx: Ctx): void;
  /**
   * For the enemies: a weapon's hit on a body the boss owns. On the last boss's death sets clock.held to 'cleared'.
   * Asked for no gone body and by no blow on a body that is not to be hit (enemies.damage turns those away);
   * by a tick of a status (`hit.kind` 'status') it may be asked for a body of its own that is not to be hit,
   * and answers by that body's state (enemies.damage says the rule: BUILD-57, point 3; row R117).
   */
  damage(state: State, ctx: Ctx, enemy: Enemy, hit: EnemyHit): EnemyHitResult;
  /**
   * Revision 1, for the rider: the boss's rest after a Rise again (exact-rules J10; the setting
   * revive_boss_rest_s). The boss keeps its health and its phase. It spends every hazard of its own (tells
   * and strikes), closes any opening, puts its loop in a rest of `seconds`, then starts the loop again from
   * the first attack of that phase with plain tells (no first-loop extra: LR34, ENEMIES-bosses.md l.196),
   * and empties the Wrong Foot log. Helpers stay. Nothing happens outside a fight.
   */
  rest?(state: State, ctx: Ctx, seconds: number): void;
  /**
   * LR67 (game-plan/BALANCE-build.md l.96: "A giant, boss or lord may hard-freeze only in a move, rest or
   * recovery without a committed hostile tell or strike. A Freeze attempt during a committed tell or strike
   * instead applies the hard-body slow ... do not slide known tells"; the lead's ruling ct77 of Dec 10, 2026,
   * 5:43 PM MT, on the integration's finding on the real loop: "A WINDUP IS COMMITTED"): is this hard body
   * of a fight committed to a hostile tell or strike on this tick, as its fight says it? true from the first
   * step of a windup to the end of its strike (a windup, a tell, a strike, and whatever the fight counts as
   * attacking and does not hold: a signature's beat, a crouch inside an attack, a slam); false while the
   * fight says the body walks, rests or recovers (an opening with them: the places where a Freeze holds the
   * body and stops that clock); undefined where the fight of this body says nothing, and for a body that is
   * not the module's, gone or unknown. A windup lays no hazard yet, so the hazards alone cannot say it. It
   * is the boss module's because only a fight knows its own phases. It writes nothing of the state, sends
   * no event and draws from no stream; asked twice of one body on one tick it answers the same.
   * WHO ASKS IT: no module by this word. A rule that is not the boss module's asks
   * `committedNow(state, ctx, enemy)` of state.ts, the one way to it, which reads the hazards beside this
   * word (the lead's ruling of Dec 2, 2026). THE WORD ADDS AND NEVER TAKES AWAY (the lead's ruling ct81 of
   * Dec 10, 2026, 7:00 PM MT): a body is committed where its fight says true here OR while a hazard of
   * the body's own stands in its tell or live, also in a walk, a rest or a recovery; a false of the fight
   * does not lift a standing hazard, and reads there as no answer does. Today: the weapons, where a Freeze
   * is laid on a hard body. WHO FILLS IT: the boss module's frame for its bosses and giants, the lords' frame for a lord, a
   * role's frame where a role has a windup of its own. No state field, no event, no hashed key. Absent =
   * the fight says nothing.
   */
  committed?(state: State, ctx: Ctx, enemyId: number): boolean | undefined;
  /**
   * For the loop, asked at step 13 and at the gate after a closed overlay, ahead of the chest's arm and
   * the hand's, only where a chest or a hand waits (the lead's bb64 of Dec 11, 2026, 1:06 AM MT, and his
   * bb66 and ct96 of 1:24 AM MT that widened it to the chest, his working picks by rule 24: the fall of a
   * middle boss is seen whole; game-plan/ENEMIES-bosses.md l.223, the settings boss_death_hitstop_s and
   * boss_death_fall_s): true while a middle boss's death plays. While it says true the loop opens no hand
   * and no chest: an earned hand stays on xp.handQueue and a touched chest stays on field.touchedChests,
   * the world's ticks going on, and both open on the first step it says false, the chest first, then the
   * hands (game-plan/GAME-PLAN-exact-rules.md D8), one after the other with no live tick between.
   * rider.rewardsClosed is called after a reward that closes with a hand or a chest still held back.
   * It reads the state and writes nothing: no word of the state is its own, so no stored hash moves by it
   * but where a chest or a hand is held back. Absent, or false: the loop opens chests and hands as it did
   * before the word. The stub says false. Not for the last boss, a lord or a Runner's escape, and not for
   * a chest touched outside a fall: the rulings name none of them.
   */
  falling?(state: State, ctx: Ctx): boolean;
}

/** S7, src/sim/cards/: XP, levels, the hand queue, building a hand, the four tools, fallbacks. */
export interface CardsModule extends Resumable {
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
  /**
   * Contract 3 (C1; exact-rules F4), for the field: called once in beginClear, right after it sets
   * run.phase 'settling' and before it settles a gem. The cards empty xp.handQueue in it and do nothing
   * else, so a second call changes nothing the first left. It stands in place of the chests' call
   * cards.gainXp(state, ctx, 0, 'clear'). Optional until the cards fill it.
   * A SECOND CALLER (row O3526; the lead's ct141 of Dec 12, 2026, 11:38 PM MT): the lords' frame, on the
   * tick a lord's victory locks, the phase still 'live', so that no hand waits through a lord's death.
   * What is earned between that tick and the clear queues again and falls at beginClear as before. No
   * other caller is opened by that word.
   */
  atClear?(state: State, ctx: Ctx): void;
}

/** S8, src/sim/chests/: chest count, recipes, the choice, the rank preview, Collect, the unopened chest at Clear. */
export interface ChestsModule extends Resumable {
  init(state: State, ctx: Ctx): void;
  /** Step 13 and the gate: open the oldest touched chest (draw it, store the draws, set the overlay). */
  open(state: State, ctx: Ctx, chestId: number): void;
  /** Step 0: an input while a chest is open. */
  overlayInput(state: State, ctx: Ctx, input: InputEvent): void;
  /**
   * For the enemies and the boss: a chest drops on the ground, with its base gold fixed. Revision 1: the
   * source may be `war`, the war chest of a caught Runner.
   */
  drop(state: State, ctx: Ctx, pos: Vec, source: ChestSource): GroundChest;
  /**
   * For the field at Clear: close every chest never opened and give the sum of their base gold (exact-rules
   * D9). Revision 1 (the lead's ruling, D9 with G3): the sum is RAW and the chests credit nothing; the
   * field credits it as gold earned at the clear, with the land and Gold gain multipliers ONCE, as an opened
   * chest's gold is.
   */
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
