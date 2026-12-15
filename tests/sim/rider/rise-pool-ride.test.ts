// ROW O3361, its first half: A POOL THAT CAN HURT AT A KNIGHT'S FALL AND INSIDE HIS SAFETY, ON THE REAL LOOP.
//
// THE PLAN:
//  - game-plan/GAME-PLAN-exact-rules.md l.95, G2: "Clear every enemy projectile in flight and all active
//    tells or marks; existing pools keep their remaining lives and are harmless to the rider during
//    `revive_safety_s`. Reinstate a surviving pool's edge marker before it can harm again."
//  - game-plan/ENEMIES-bosses.md l.196: "At that moment every enemy attack in flight (bolts, kegs, dives,
//    charges, travelling bands) is removed, and every mark is cleared. Lingering pools, clouds and caltrop
//    patches stay but cannot hurt during the safety window."
//  - game-plan/GAME-PLAN-systems.md l.114: "pools stay but cannot hurt during it".
//  - game-plan/ENEMIES-behaviours.md l.548 to l.557, Lingering Bile, the rule of its land: "Live for 2.50 s,
//    marked disk, Graze once on the first eligible overlap"; "Same pool on tougher and elite versions".
//
// WHY THIS FILE: the rides of the rise that stand (./rise-ride.test.ts and its neighbours, on their own
// heads) meet pools at a fall, and each of those carries an `effect` (a slow patch, a solid), so none of
// them can land a hit; they say so themselves. A pool that CAN hurt was held on stubs alone. On the real
// loop the pools that can hurt are of two makings (src/sim/contract/types.ts, at 'patch': "a patch that
// lands once (`once` true: a pool, a bile), one that stays and lands again (Hazard.again)"). The land whose
// rule is Lingering Bile lays the first kind in every level, and a knight who falls beside one is met here.
//
// THE FAULT IT WAS WRITTEN RED FOR (found Dec 12, 2026, by this row's probes; the lead's word rf122 of
// 9:09 PM MT that day: "A live pool that grazes once and is taken off the field at a rise is A FAULT ... a
// live thing whose mark is lingering ground is kept; one still in its tell is cleared as now"): the rise
// spent every live hazard that is `once`, as a shot in flight is, and a pool that grazes once is `once`
// too. So a live Lingering Bile pool went off the field with the shots. Clauses (3) to (6) are red on that.
//
// THE KNIGHT WHO FALLS BESIDE A POOL (PoolRider): a rider's reckoning and no rule; he reads the state as a
// player reads the screen and answers through inputs alone.
//  - He rides at the nearest body (tests/sound/arms.ts, AtRider) until one more hit as hard as the hardest
//    he has taken would fell him.
//  - From then he is the bed's kiter (tests/sim/integration/bed.ts, EveryTickRider) while no pool that can
//    hurt lies live, and rides at the nearest body again while one does: so he falls with it on the field.
//  - After his rise he rides to the middle of the nearest live pool that can hurt and stands there; with
//    none he rides at the nearest body.
//  - Under a hand or a chest he is the bed's kiter (its answers); under the revive's prompt he sends nothing
//    while the guard stands and Rise again from then.
//  - He is told which pools he is ridden to (`Wanted`): any that can hurt, for clauses (1) to (7); those that
//    land once and are none of the land's rule, for clauses (8) to (12). The second knight goes on kiting
//    beside a pool of the land's rule and waits for a body's, so he falls beside one of those.
// A POOL THAT CAN HURT is read from the contract's words alone, never from its maker's own bag: a hazard
// with no `effect`, a raw damage above nothing and a mark of the family of lingering ground (markFamilyOf,
// 'patch').
//
// THE RIDES: every level of the land whose rule is named Lingering Bile in the plan's text, both seeds of
// the bed, the Revive owned, by a save that has ridden before.
// PICK (game-plan/GAME-PLAN-exact-rules.md l.95, G2, names no level): those levels, because the plan lays
// a pool that can hurt in each of them by the land's own rule; clause (2) is red when no ride of them
// meets one at a fall. To undo: other levels in `rides`.
// A ride ends with its run, or on the first world tick after the safety and after the end of every pool of
// his fall: nothing later is asked.
//
// One clause a test, each at the data's own start of the view and at a view of 1 BY NAME (ZOOM_NONE): none
// is a clause of the view.
//   (1) the modules are the real ones; the data gives a charge and a safety;
//   (2) THE MEETING: on one ride at least a pool that can hurt, and lands once, lies live at his fall with
//       life left;
//   (3) G2, "existing pools keep their remaining lives": each such pool lies after the call of his answer
//       as it lay at his fall: live, with its end, its shape and its mark;
//   (4) and on every world tick after it before its end, unless its own one hit landed; on none past its end;
//   (5) G2, "harmless to the rider during revive_safety_s": on no world tick inside the safety does a hit
//       land or his health fall, and on one ride at least he stands there in a live pool of his fall that
//       lands once, and its hit is met and turned away;
//   (6) "before it can harm again" (G2); "Graze once" (ENEMIES-behaviours.md l.553): on one ride at least a
//       pool of his fall that outlives the safety with him in it lands its one hit after the safety, and is
//       lies no more from that hit (live and not seen to its end: `lies`);
//   (7) G2, "Clear ... all active tells or marks": nothing that stood in its tell at his fall stands after
//       the call of his answer, a pool that can hurt among it; on one ride at least something stood in its
//       tell at his fall. (The witness is any hazard in its tell: on these rides no POOL that can hurt
//       stood in its tell at a fall, STATED by this row's probe of Dec 12, 2026, so a clause of such
//       pools alone held nothing.)
//
// THE SECOND MAKER OF A POOL THAT LANDS ONCE (clauses (8) to (12)): a body's own pool, none of the land's
// rule. game-plan/ENEMIES-behaviours.md l.268, the Venom Toad's glob: "After its tell, the fixed 1.00 L
// diameter pool deals Graze once to the first eligible rider overlap during its 2.50 s live window." The
// rise's rule names no maker, and the cure reads none (a mark of lingering ground, `once` or not): these
// clauses hold that on the loop, for the knight of clauses (1) to (7) mostly falls beside the land's own.
//   (8) THE MEETING: on one ride at least a pool that lands once and is none of the land's rule lies live
//       at his fall with life left past the call of his answer;
//   (9) each such pool lies after that call as it lay, and on every world tick before its end unless its
//       own one hit landed; on none past its end;
//  (10) on no world tick inside the safety does a hit land or his health fall, and on one ride at least he
//       stands there in such a pool and a hit of a mark is met and turned away;
//  (11) no such pool lands its hit before the safety's end; one he stands in, live, on the first world
//       tick at or past that end lands its one hit on that tick and lies no more from it; every pool of
//       a fall is read as one that did so or one that ended sooner or that he had left;
//  (12) the witness of (11), of the two views TOGETHER: at one of them at least a pool lands that hit. It
//       is no clause of the view and is not asked at each: such a pool lives about as long as the safety
//       (its live window of l.268 beside revive_safety_s), so few outlive it with him in them and a view may meet none.
//  (18) ROW O3498 of the keeper's list, what the lead's pr266 (3) left of it (the keeper's word of Dec 13,
//       2026, 2:34 AM MT: "a ride of the rules with a Venom Toad's own pool (src/sim/enemies/skirmisher.ts,
//       Land 3) at a fall and a rise"): BY NAME. The clauses (8) to (11) tell their pool by what it is not;
//       this one says whose it is: at each view a pool of those met at (8) carries the name of the Venom
//       Toad's card (ENEMIES-behaviours.md l.261) and was laid in a level of the land that card names, so
//       the clauses (9) to (11), which read every pool met, are asked of a Toad's own.
//
// THE THIRD MAKING, A POOL THAT STAYS AND LANDS AGAIN (clauses (13) to (17); taken by this builder as the
// next open clause of the row, Dec 13, 2026). game-plan/ENEMIES-elites.md l.177, the pools a named elite leaves in
// its wake: "Graze once per rider overlap". src/sim/contract/types.ts, H3: such a pool lands once an overlap
// and is "armed again when the rider has left it". The third knight (`STAYS`) goes on kiting beside every
// pool that lands once and falls beside one that stays. After his rise he rides into it, as the others do.
//  (13) THE MEETING: on one ride at least a pool that stays lies live at his fall with life left past the
//       call of his answer; none of them is of the land's rule;
//  (14) each such pool lies after that call as it lay, and on every world tick after it before its end, a
//       hit of its own landed or not (a pool that stays is not spent by its hit); on none past its end;
//  (15) on no world tick inside the safety does a hit land or his health fall, on any ride of this knight;
//  (16) a pool that stays, which he was CLEAR of after his rise (`clearOf`) and stands in, live, on the world
//       tick before the first at or past the safety's end, lands a hit on that first tick and lies on: a
//       touch the safety turned away is no overlap spent ("before it can harm again"). Every pool of a fall
//       is read as one of five (`staysHarm`): one that did so; one that ended sooner or that he had left; one
//       he was never clear of since his rise, whose overlap may be the one of before his fall and its one
//       Graze spent; one under another attack's hit on that tick; or a fault;
//  (17) the witnesses of (15) and (16), of the two views TOGETHER: he stands inside the safety in such a pool
//       and a hit of a mark is met and turned away; and one such pool lands that hit after the safety. No
//       clause of the view, for the reason of (12): a ride meets few of them.
// THE CONTROLS of (14), (15) and (16), each ridden once at the data's own start with one line of
// src/sim/rider/index.ts turned on disk and turned back (MEASURED Dec 13, 2026; the record has the lines):
// the rise spending every live hazard: (14) red alone; the safety turning away a body's touch alone: (15)
// red alone; a turned touch of a pool that stays read as its landed hit: (16) red alone.
// NOT ASKED of a pool that stays: that it lands a SECOND hit after he has left it and come back. Its attack
// carries its maker's card's name, which that maker's other hits carry too, so a second hit of that name is
// not shown to be the pool's by the events alone. ./rise.test.ts and ./life.test.ts hold that on their stage.
//
// NOT HELD HERE, and said so that no clause is read for more than it holds:
//  - "Reinstate a surviving pool's edge marker": the picture is not the rider's. Clause (3) holds that the
//    rise moves nothing of the pool's mark in the state, so the state has nothing to reinstate;
//  - a boss's own lying ground at a rise (rows O3173 and O3182 of the keeper's list).
//
// THE TURN OF ROW O3361 (Dec 14, 2026; floor reader 9's ruling of 1:51 PM MT: the second of the three, the case
// asked more than the plan's line; the game stands). Five reds at the tip of trial t70, each read on a print:
//  - (9): a pool that lands once landed its hit on the tick his BODY first reached it, his centre outside it
//    the tick before. The plan's word is the overlap of the rider, not of his centre (ENEMIES-behaviours.md
//    l.268, "Graze once to the first eligible rider overlap"). `hitOf` now takes such a hit too, and ties it
//    to the pool by four words, not one: its attack, its maker, its damage class and its raw;
//  - (11): another attack's hit of a higher class took the first tick past the safety. The plan's order is
//    asked of it (ENEMIES-behaviours.md l.27: "apply the highest eligible damage class, then attack before
//    body on a tie, ...; never stack"): such a pool is `other` in harmOf, and a hit that took the tick from
//    BELOW the pool's class, or a body's touch of the pool's own class, is a fault;
//  - (13), (14), (17): G2 (GAME-PLAN-exact-rules.md l.95) says what a pool that lies at a rise keeps and when
//    it may harm again; it promises no knight a meeting with one, and the rides no longer chanced on one. The
//    knight of (13) to (17) now SEEKS the maker of such a pool (ENEMIES-elites.md l.164 and l.172 to l.177,
//    the Bile-Belly Troll's Acid Stampede, whose wake the pools are) and holds the reach that card strikes
//    from (l.174, its `When`). Every expect of (13) to (17) stands as it stood: the witnesses are found anew
//    on the real loop and none is let go.
//
// No number of the game is typed here: the safety, the charge and the guard's end are read from the data
// and the state.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, settingNumber, strings, views } from '../../../src/data/index';
import { hypot } from '../../../src/core/math';
import { MODULE_NAMES, STEER_GRID, ZOOM_NONE, buildModules, createSim, levelId, markFamilyOf, ticksOf } from '../../../src/sim/index';
import type { Hazard, InputBody, LevelId, RunStart, SimEvent, State } from '../../../src/sim/index';
import { AtRider } from '../../sound/arms';
import { BED_SEEDS, EveryTickRider, data, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

const NONE = 0;
const ONCE = 1;
/** The most faults one clause prints. */
const SHOWN = 5;

const CHARGES = settingNumber('revive_charges');
const SAFE = ticksOf(settingNumber('revive_safety_s'));

/** The plan's name of the land rule that leaves a pool (game-plan/ENEMIES-behaviours.md l.548; GAME-PLAN-text.md l.615). */
const RULE = 'Lingering Bile';
/** The family of a mark that is lingering ground (src/sim/contract/types.ts, DANGER_MARK_KINDS, 'patch'). */
const GROUND = 'patch';

const RISE: InputBody = { type: 'prompt', prompt: 'revive', rise: true };

/** The two rows of the view these clauses are ridden at: none of them is a clause of the view. */
const VIEWS: readonly (readonly [string, Partial<RunStart>])[] = [
  ['the data\'s own start of the view', {}],
  ['a view of 1, by name (ZOOM_NONE)', { fieldZoomStart: ZOOM_NONE }],
];

/** A pool that can hurt, by the contract's words alone: lingering ground with no effect and a raw damage. */
const canHurt = (h: Hazard): boolean => h.effect === undefined && (h.raw ?? NONE) > NONE && h.mark !== undefined && markFamilyOf(h.mark.kind) === GROUND;
/** One that lies live and has not landed its hit (a pool seen to its end is spent by the word). */
const lies = (h: Hazard): boolean => canHurt(h) && h.phase === 'live' && h.seen !== 'spent';
/** One still in its tell. */
const warned = (h: Hazard): boolean => canHurt(h) && h.phase === 'tell';

/** What tells the pool a knight is ridden to fall beside: a word on a hazard and on what the watch wrote of it. */
type Wanted = (p: { attack: string; once: boolean }) => boolean;
/** Any pool that can hurt: the knight of clauses (1) to (7). */
const ANY: Wanted = () => true;
/**
 * A pool that lands once and is none of the land's rule: the knight of clauses (8) to (11). On these levels
 * it is the pool a glob leaves (game-plan/ENEMIES-behaviours.md l.263 to l.268, the Venom Toad's Acid Glob
 * and Puddle; src/sim/enemies/skirmisher.ts), the second maker of a pool that lands once. It is told by
 * what it is not, so that no name of a card is typed here; clause (8) prints the names it met.
 */
const BODYS: Wanted = (p) => p.once && p.attack !== RULE;
/**
 * Row O3498: the Venom Toad's card and its land by the plan's own words (game-plan/ENEMIES-behaviours.md
 * l.261: "LA3 Venom Toad uses Acid Glob and Puddle"; l.263, the card's heading). The pool carries the card's
 * name as its attack (src/sim/enemies/skirmisher.ts, ACID and poolsFollow).
 */
const TOADS_CARD = 'Acid Glob and Puddle';
const TOADS_LAND = 'LA3';
/**
 * A pool that STAYS and lands again (src/sim/contract/types.ts, at 'patch': "one that stays and lands again
 * (Hazard.again)"): the knight of clauses (13) to (17). On these levels it is the pool a named elite leaves in
 * its wake (game-plan/ENEMIES-elites.md l.177, "Graze once per rider overlap"). Told by the contract's word
 * `once` alone, so that no name of a card is typed here; clause (13) prints the names it met.
 * PICK (game-plan/ENEMIES-elites.md l.177 names the wake and its one Graze an overlap, and no word of the
 * state that tells such a pool): it is told by the contract's `once`, false, and by nothing of its maker. A
 * pick of this test's alone: it bounds what clauses (13) to (17) ask and moves no rule. To undo: name the
 * makers' cards here and tell the pool by its attack.
 */
const STAYS: Wanted = (p) => !p.once;

/** The radius of his body that a hit is read at (game-plan/BALANCE-feel.md l.188, `rider_hurt_radius_L`). */
const HURT = settingNumber('rider_hurt_radius_L');

/**
 * Row O3361, the turn: the card whose wake is the pool that stays, by the plan's own heading
 * (game-plan/ENEMIES-elites.md l.172, "Acid Stampede", under l.164's Bile-Belly Troll), as the elites' own
 * tests name a card. It steers the knight of (13) to (17) and tells no pool: a pool is told by `once` alone.
 */
const WAKE_CARD = 'Acid Stampede, Bile-Belly Troll';
/** Its maker's name, the heading's second part (src/sim/enemies/elites/cards.ts reads the first so). */
const WAKE_MAKER = WAKE_CARD.slice(WAKE_CARD.indexOf(',') + ONCE).trim();
/** The body of that name in the data's bestiary; a throw here says the data names none. */
const MAKER_BODY = Object.values(views.bestiaryWords.entries).find((e) => e.name === WAKE_MAKER)!.id;
/** The far end of the reach the card strikes from (ENEMIES-elites.md l.174, "within 1.20 to 3.40 L": its `When`, `to_L`). */
const REACH_TO = enemyCardNumber(WAKE_CARD, 'When', 'to_L');

/** How high a damage class stands: its damage in the data (src/sim/rider/index.ts, classSetting; BALANCE.md l.83 to l.86). */
const heightOf = (cls: string): number => settingNumber(cls.toLowerCase() as Parameters<typeof settingNumber>[typeof NONE]);
/** The attack a body's touch is told by (src/sim/rider/index.ts, takeHits: `attack: 'contact'`). */
const TOUCH = 'contact';

/** A round pool as it lay before a step: its id, its middle, and how far from it his BODY reaches it. */
interface Lay { id: number; x: number; y: number; reach: number }
const layOf = (h: Hazard): Lay[] => (h.shape.kind === 'circle' ? [{ id: h.id, x: h.shape.x, y: h.shape.y, reach: h.shape.r + HURT }] : []);
/**
 * How near his way from `a` to `b` came to a pool's middle. The game reads the touch SWEPT, from where he
 * stood to where he stands (src/sim/rider/index.ts, takeHits: shapeTouchesRider of his `prev` and his `pos`).
 */
function nearOf(a: { x: number; y: number }, b: { x: number; y: number }, p: Lay): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const long = dx * dx + dy * dy;
  const along = long > NONE ? Math.min(ONCE, Math.max(NONE, ((p.x - a.x) * dx + (p.y - a.y) * dy) / long)) : NONE;
  return hypot(p.x - (a.x + along * dx), p.y - (a.y + along * dy));
}

/** How far his centre is from the middle of a round pool; null for a shape that is no circle. */
function farOf(state: State, h: Hazard): number | null {
  const shape = h.shape;
  if (shape.kind !== 'circle') return null;
  return hypot(shape.x - state.rider.pos.x, shape.y - state.rider.pos.y);
}
/** True where his centre lies in a round pool. */
function standsIn(state: State, h: Hazard): boolean {
  const far = farOf(state, h);
  return far !== null && h.shape.kind === 'circle' && far <= h.shape.r;
}

/**
 * True where he is CLEAR of a round pool: his centre farther from its rim than the pool with his body is
 * wide, so no step of his on that tick reaches it and the overlap he had with it, if any, is over (types.ts,
 * H3: "armed again when the rider has left it"). A reckoning of the test's that errs to the far side: a
 * knight nearer than that is said to be neither in it nor clear of it.
 * PICK (game-plan/GAME-PLAN-exact-rules.md l.95, G2, "before it can harm again", and ENEMIES-elites.md l.177,
 * "Graze once per rider overlap", do not say whether an overlap that began before his fall is the same
 * overlap after his rise): clause (16) asks its hit only of a pool he was clear of after his rise, and of a
 * pool he never left it asks none. A pick of this test's alone: it bounds what (16) asks and moves no rule.
 * To undo: ask the hit of every pool of a fall that stays (drop the list `held` of staysHarm).
 */
function clearOf(state: State, h: Hazard): boolean {
  const far = farOf(state, h);
  if (far === null || h.shape.kind !== 'circle') return false;
  const reach = h.shape.r + HURT;
  return far - reach > reach;
}

/** A pool as the watch writes it: everything of it the rise might move. */
interface PoolSeen {
  id: number;
  attack: string;
  once: boolean;
  endAt: number;
  /** Row O3361, the turn: its damage class, its raw and its maker, by the contract's words. */
  cls: string;
  raw: number | undefined;
  owner: number;
  /** Its phase, its ticks, its raw, its shape and its mark, as one text. */
  whole: string;
}
const seenOf = (h: Hazard): PoolSeen => ({
  id: h.id, attack: h.attack, once: h.once, endAt: h.endAt, cls: h.class, raw: h.raw, owner: h.ownerId,
  whole: JSON.stringify({ phase: h.phase, liveAt: h.liveAt, endAt: h.endAt, once: h.once, raw: h.raw, shape: h.shape, mark: h.mark }),
});

/** One world tick after the rise. */
interface After {
  tick: number;
  /** The ids of the pools that lie live after it. */
  live: number[];
  /** Of those, the ones his centre lies in. */
  inside: number[];
  /** Of those, the ones he is clear of (clearOf). */
  clear: number[];
  hp0: number;
  hp1: number;
  /** The hits that landed in it, by the count of the run. */
  landed: number;
  /** The hits of a mark that were met in it, and those of them turned away (rider.own.kinds). */
  met: number;
  turned: number;
  /** The attacks of the hits told in it. */
  hits: string[];
  /** Row O3361, the turn: those hits whole: attack, damage class, raw and the body they came from. */
  told: { attack: string; cls: string; raw: number; from: number }[];
  /** Row O3361, the turn: of the round pools that lay live BEFORE this tick's step, the ones his BODY reached in it (nearOf). */
  touched: number[];
}

interface PoolRide {
  /** Null where he never fell. */
  fall: { tick: number; live: PoolSeen[]; warned: PoolSeen[]; tells: PoolSeen[] } | null;
  /** Null where he never rose. */
  rise: { tick: number; until: number; live: PoolSeen[]; all: number[] } | null;
  /** The world ticks after the call of his answer, that call's own among them. */
  after: After[];
  rises: number;
}

class PoolRider {
  private readonly kiter: EveryTickRider;
  private readonly at: AtRider;
  /** His health at his last call, and the hardest hit he has taken. */
  private health: number | null = null;
  private hardest = NONE;

  constructor(seed: number, private readonly wanted: Wanted, private readonly maker: string | null = null) {
    this.kiter = new EveryTickRider(seed);
    this.at = new AtRider(seed);
  }

  inputs(state: State): InputBody[] {
    if (state.run.overlay !== null) return this.kiter.inputs(state);
    const now = state.rider.hp;
    if (this.health !== null && this.health - now > this.hardest) this.hardest = this.health - now;
    this.health = now;
    let aim: Hazard | undefined;
    let near = NONE;
    for (const h of state.hazards) {
      if (!lies(h) || !this.wanted(h)) continue;
      const far = farOf(state, h);
      if (far === null || (aim !== undefined && far >= near)) continue;
      aim = h;
      near = far;
    }
    if (state.stats.rises > NONE) return aim === undefined ? this.at.inputs(state) : this.into(state, aim, near);
    const low = this.hardest > NONE && now <= this.hardest;
    if (!low || aim !== undefined) return this.at.inputs(state);
    return this.maker === null ? this.kiter.inputs(state) : this.seek(state, this.maker);
  }

  /**
   * Row O3361, the turn: low, and no wanted pool lying, the knight who seeks a maker does not ride off from
   * it. Farther from the nearest body of that maker than the reach its card strikes from, he rides at it;
   * inside that reach, and on a field without it, he is the bed's rider as before.
   */
  private seek(state: State, maker: string): InputBody[] {
    const wander = this.kiter.inputs(state);
    const from = state.rider.pos;
    let aim: State['enemies'][number] | undefined;
    let near = NONE;
    for (const e of state.enemies) {
      if (e.body !== maker) continue;
      const far = hypot(e.pos.x - from.x, e.pos.y - from.y);
      if (aim !== undefined && far >= near) continue;
      aim = e;
      near = far;
    }
    if (aim === undefined || near <= REACH_TO) return wander;
    return [{ type: 'steer', x: Math.round(((aim.pos.x - from.x) / near) * STEER_GRID) + NONE, y: Math.round(((aim.pos.y - from.y) / near) * STEER_GRID) + NONE }];
  }

  /** To the pool's middle; well inside it he stands. `+ 0` as the bed's riders do: no minus zero goes into an input. */
  private into(state: State, h: Hazard, far: number): InputBody[] {
    if (h.shape.kind !== 'circle' || far + far <= h.shape.r) return [{ type: 'steer', x: NONE, y: NONE }];
    const from = state.rider.pos;
    return [{ type: 'steer', x: Math.round(((h.shape.x - from.x) / far) * STEER_GRID) + NONE, y: Math.round(((h.shape.y - from.y) / far) * STEER_GRID) + NONE }];
  }
}

type Kinds = Record<string, { met: number; turned: number }>;
function metOf(state: State): { met: number; turned: number } {
  const kinds = (state.rider.own as unknown as { kinds: Kinds }).kinds;
  let met = NONE;
  let turned = NONE;
  for (const k of Object.values(kinds)) {
    met += k.met;
    turned += k.turned;
  }
  return { met, turned };
}

function ride(view: Partial<RunStart>, seed: number, id: LevelId, wanted: Wanted, maker: string | null = null): PoolRide {
  // A level after the bed's own is ridden by a save that has ridden before (tests/sim/integration/level-ride.ts).
  const begun: RunStart = { ...start, ...view, level: id, firstRun: false, purchases: { ...start.purchases, revive: true } };
  const sim = createSim(begun, seed, 'computer', buildModules());
  const length = ticksOf(data.level(id).lengthS);
  const rider = new PoolRider(seed, wanted, maker);
  const out: PoolRide = { fall: null, rise: null, after: [], rises: NONE };
  // A ride ends with its run or at its stop below; the cap is the bed's own, twice the level's length.
  const cap = length + length;
  for (let n = NONE; n < cap && sim.state.run.end === null; n++) {
    const before = sim.state;
    const prompt = before.run.overlay !== null && before.run.overlay.kind === 'revive';
    const hp0 = before.rider.hp;
    const hits0 = before.stats.hitsTaken;
    const met0 = metOf(before);
    const pos0 = { x: before.rider.pos.x, y: before.rider.pos.y };
    const lay0 = out.fall === null ? [] : before.hazards.filter(lies).flatMap(layOf);
    const sent = !prompt ? rider.inputs(before) : before.run.gateTick < before.run.overlay!.inputFrom ? [] : [RISE];
    const report = sim.step(sent);
    const state = sim.state;
    if (out.fall === null && hp0 > NONE && state.rider.hp <= NONE) {
      out.fall = { tick: state.clock.tick, live: state.hazards.filter(lies).map(seenOf), warned: state.hazards.filter(warned).map(seenOf), tells: state.hazards.filter((h) => h.phase === 'tell').map(seenOf) };
    }
    const rose = out.rise === null && state.stats.rises > NONE;
    if (rose) {
      out.rise = { tick: state.clock.tick, until: state.rider.reviveSafetyUntil, live: state.hazards.filter(lies).map(seenOf), all: state.hazards.filter((h) => h.phase !== 'spent').map((h) => h.id) };
    }
    out.rises = state.stats.rises;
    if (out.rise !== null && report.worldTick) {
      const met1 = metOf(state);
      const live = state.hazards.filter(lies);
      const told = report.events.filter((e): e is Extract<SimEvent, { type: 'riderHit' }> => e.type === 'riderHit');
      out.after.push({
        tick: state.clock.tick, live: live.map((h) => h.id), inside: live.filter((h) => standsIn(state, h)).map((h) => h.id),
        clear: live.filter((h) => clearOf(state, h)).map((h) => h.id),
        hp0, hp1: state.rider.hp, landed: state.stats.hitsTaken - hits0, met: met1.met - met0.met, turned: met1.turned - met0.turned,
        hits: told.map((e) => e.attack),
        told: told.map((e) => ({ attack: e.attack, cls: e.class, raw: e.raw, from: e.from })),
        touched: lay0.filter((p) => nearOf(pos0, state.rider.pos, p) <= p.reach).map((p) => p.id),
      });
      // THE STOP: past the safety and past the end of every pool of his fall nothing more is asked.
      const last = out.fall === null ? NONE : out.fall.live.reduce((most, p) => Math.max(most, p.endAt), NONE);
      if (state.clock.tick > out.rise.until && state.clock.tick > last) break;
    }
    // A stop a right game never meets: a rise beyond the data's charges.
    if (out.rises > CHARGES) break;
  }
  return out;
}

/**
 * The world tick on which a pool that lands once landed its hit: a hit of its attack is told and lands, he
 * stood in it on the tick before, and it lies no more (`lies`: live and not seen to its end; the word is of
 * the state's own marks, and no clause asks that it is gone from state.hazards). Undefined where it never did.
 * Row O3361, the turn (ENEMIES-behaviours.md l.268, "the first eligible rider overlap"): where his centre
 * was not in it the tick before, the hit is the pool's where his BODY reached it on the tick itself and the
 * hit told is the pool's by its attack, its maker, its damage class and its raw together.
 */
function hitOf(r: PoolRide, pool: PoolSeen): After | undefined {
  return r.after.find((t, i) => {
    const before = r.after[i - ONCE];
    if (!(t.tick <= pool.endAt && t.landed > NONE && t.hits.includes(pool.attack) && !t.live.includes(pool.id))) return false;
    if (before !== undefined && before.inside.includes(pool.id)) return true;
    return t.touched.includes(pool.id) && t.told.some((e) => e.attack === pool.attack && e.from === pool.owner && e.cls === pool.cls && e.raw === pool.raw);
  });
}

/** Every level of the land whose rule the plan's text names RULE. */
function levelsOf(): LevelId[] {
  const named = Object.values(views.landRuleNames.byLand).find((e) => strings[e.key] === RULE)!;
  const land = data.tables.levels.find((l) => l.number === named.number)!;
  return land.levels.map((row) => levelId({ land: land.number, level: row.level }));
}

const shown = (faults: readonly string[]): string => `${faults.length} such; the first: ${faults.slice(NONE, SHOWN).join('; ')}`;

describe.each(VIEWS)('O3361: a pool that can hurt at a knight\'s fall and inside his safety, on the real loop (GAME-PLAN-exact-rules.md l.95, G2); %s', (_name, view) => {
  /** Each ride is ridden once, by the first clause that asks for it. */
  const ridden = new Map<string, PoolRide>();
  function rides(): { name: string; r: PoolRide }[] {
    return levelsOf().flatMap((id) => BED_SEEDS.map((seed) => {
      const name = `${id}, seed ${seed}`;
      let r = ridden.get(name);
      if (r === undefined) {
        r = ride(view, seed, id, ANY);
        ridden.set(name, r);
      }
      return { name, r };
    }));
  }
  /** The rides on which he fell and rose, with the pools that lay live at his fall. */
  function met(): { name: string; r: PoolRide; fall: NonNullable<PoolRide['fall']>; rise: NonNullable<PoolRide['rise']> }[] {
    return rides().flatMap(({ name, r }) => (r.fall !== null && r.rise !== null && r.fall.live.length > NONE ? [{ name, r, fall: r.fall, rise: r.rise }] : []));
  }

  it('(1) the modules of the rides are the real ones, and the data gives a charge and a safety', () => {
    // Every module of the registry is its builder's own: none is the contract's stub.
    expect(realModules()).toEqual([...MODULE_NAMES]);
    expect(CHARGES).toBeGreaterThan(NONE);
    expect(SAFE).toBeGreaterThan(NONE);
  });

  it('(2) THE MEETING: every knight falls and rises once; on one ride at least a pool that can hurt, and lands once, lies live at his fall with life left', () => {
    const faults: string[] = [];
    for (const { name, r } of rides()) if (r.fall === null || r.rise === null) faults.push(`${name}: ${r.fall === null ? 'he never fell' : 'he never rose'}`);
    expect(faults, shown(faults)).toEqual([]);
    const once = met().filter(({ fall }) => fall.live.some((p) => p.once && p.endAt > fall.tick));
    expect(once.length, 'no knight fell beside a live pool that can hurt: the clauses after this one hold nothing').toBeGreaterThan(NONE);
  });

  it('(3) G2, "existing pools keep their remaining lives": each pool that can hurt and lay live at his fall lies after the call of his answer as it lay: live, with its end, its shape and its mark', () => {
    const faults: string[] = [];
    for (const { name, fall, rise } of met()) {
      for (const pool of fall.live) {
        // The call of his answer may ride one world tick: a pool whose end is that tick is past its life.
        if (pool.endAt <= rise.tick) continue;
        const now = rise.live.find((p) => p.id === pool.id);
        if (now === undefined) faults.push(`${name}: the pool ${pool.id} (${pool.attack}), ${pool.endAt - fall.tick} ticks from its end at his fall, is off the field after his rise`);
        else if (now.whole !== pool.whole) faults.push(`${name}: the pool ${pool.id} was ${pool.whole} and is ${now.whole}`);
      }
    }
    expect(met().length).toBeGreaterThan(NONE);
    expect(faults, shown(faults)).toEqual([]);
  });

  it('(4) G2, "keep their remaining lives": each such pool lies on every world tick after his rise that is before its end, unless its own one hit has landed; on none past its end; on one ride at least he outlives one', () => {
    const faults: string[] = [];
    const outlived: string[] = [];
    for (const { name, r, fall } of met()) {
      for (const pool of fall.live) {
        // A pool that lands once is off the field from the tick its hit is told (ENEMIES-behaviours.md l.553, "Graze once").
        const hit = pool.once ? hitOf(r, pool) : undefined;
        const gone = r.after.find((t) => t.tick < pool.endAt && (hit === undefined || t.tick < hit.tick) && !t.live.includes(pool.id));
        const late = r.after.find((t) => t.tick > pool.endAt && t.live.includes(pool.id));
        if (gone !== undefined) faults.push(`${name}: the pool ${pool.id} is off the field at world tick ${gone.tick}, ${pool.endAt - gone.tick} before its end, and no hit of it landed`);
        if (late !== undefined) faults.push(`${name}: the pool ${pool.id} lies yet at world tick ${late.tick}, past its end ${pool.endAt}`);
        if (r.after.some((t) => t.tick > pool.endAt)) outlived.push(`${name}: ${pool.id}`);
      }
    }
    expect(faults, shown(faults)).toEqual([]);
    expect(outlived.length, 'no knight outlived a pool of his fall: the clause holds no end').toBeGreaterThan(NONE);
  });

  it('(5) G2, "harmless to the rider during revive_safety_s": the safety ends no sooner than revive_safety_s after the tick of his fall; on no world tick before it does a hit land or his health fall; on one ride at least he stands there in a live pool of his fall that lands once, and a hit is met and turned away', () => {
    const faults: string[] = [];
    const stood: string[] = [];
    for (const { name, r } of rides()) {
      if (r.rise === null || r.fall === null) continue;
      const { until } = r.rise;
      // The prompt holds the world, so the tick of his rise is the tick of his fall; a hand or a chest that
      // waited starts the safety later, with live play (G2), and never sooner.
      if (until < r.fall.tick + SAFE) faults.push(`${name}: the safety ends at ${until}, sooner than revive_safety_s after his fall at ${r.fall.tick}`);
      // The witness is a pool that lands once: the kind the rise spent, so the kind the safety must now cover.
      const of = r.fall.live.filter((p) => p.once).map((p) => p.id);
      for (const t of r.after) {
        if (t.tick >= until) continue;
        if (t.landed > NONE || t.hp1 < t.hp0) faults.push(`${name}: world tick ${t.tick}, ${until - t.tick} before the safety's end: ${t.landed} hit(s) landed, ${t.hp0} to ${t.hp1}`);
        if (t.inside.some((id) => of.includes(id)) && t.met > NONE && t.turned === t.met) stood.push(`${name}: tick ${t.tick}`);
      }
    }
    expect(faults, shown(faults)).toEqual([]);
    expect(stood.length, 'no knight stood in a live pool of his fall that lands once inside the safety: nothing is shown to be turned away').toBeGreaterThan(NONE);
  });

  it('(6) G2, "before it can harm again"; "Graze once": on one ride at least a pool of his fall that lands once and outlives the safety with him in it lands its hit on a world tick at or after the safety\'s end, and lies no more from that hit', () => {
    const grazed: string[] = [];
    for (const { name, r, fall, rise } of met()) {
      for (const pool of fall.live) {
        if (!pool.once) continue;
        const hit = hitOf(r, pool);
        if (hit !== undefined && hit.tick >= rise.until) grazed.push(`${name}: ${pool.id} at ${hit.tick}`);
      }
    }
    expect(grazed.length, 'no pool of a fall landed its hit after the safety: nothing is shown to harm again').toBeGreaterThan(NONE);
  });

  it('(7) G2, "Clear ... all active tells or marks": nothing that stood in its tell at his fall stands after the call of his answer, a pool that can hurt among it; on one ride at least something stood in its tell at his fall', () => {
    const faults: string[] = [];
    const told: string[] = [];
    for (const { name, r } of rides()) {
      if (r.rise === null || r.fall === null) continue;
      if (r.fall.tells.length > NONE) told.push(`${name}: ${r.fall.tells.length}`);
      for (const h of r.fall.tells) if (r.rise.all.includes(h.id)) faults.push(`${name}: the hazard ${h.id} (${h.attack}), in its tell at his fall, stands after his rise`);
      // Every pool that can hurt and stood in its tell is one of those: held by name, so that the clause says so.
      for (const pool of r.fall.warned) if (!r.fall.tells.some((h) => h.id === pool.id)) faults.push(`${name}: the pool ${pool.id} (${pool.attack}) in its tell is none of the hazards in their tell`);
    }
    expect(faults, shown(faults)).toEqual([]);
    expect(told.length, 'nothing stood in its tell at any fall: the clause holds nothing').toBeGreaterThan(NONE);
  });
});

/** The rides of the knight of clauses (8) to (12): each is ridden once a view, by the first clause that asks for it. */
const BODY_RIDDEN = new Map<string, PoolRide>();
function bodyRides(at: string, view: Partial<RunStart>): { name: string; r: PoolRide }[] {
  return levelsOf().flatMap((id) => BED_SEEDS.map((seed) => {
    const name = `${id}, seed ${seed}`;
    const key = `${at}: ${name}`;
    let r = BODY_RIDDEN.get(key);
    if (r === undefined) {
      r = ride(view, seed, id, BODYS);
      BODY_RIDDEN.set(key, r);
    }
    return { name, r };
  }));
}
/** Of those, the rides on which he fell beside such a pool with life left and rose, with those pools. */
function bodyMet(at: string, view: Partial<RunStart>): { name: string; r: PoolRide; fall: NonNullable<PoolRide['fall']>; rise: NonNullable<PoolRide['rise']>; pools: PoolSeen[] }[] {
  return bodyRides(at, view).flatMap(({ name, r }) => {
    if (r.fall === null || r.rise === null) return [];
    const { fall, rise } = r;
    const pools = fall.live.filter((p) => BODYS(p) && p.endAt > rise.tick);
    return pools.length > NONE ? [{ name, r, fall, rise, pools }] : [];
  });
}
/**
 * Clause (11) and (12), read of one view: `faults`, a hit before the safety's end, or none on the first
 * world tick at or past it from a pool he stood in, live; `grazed`, the pools that landed on that tick;
 * `ended`, the pools whose life ended before it or that he had left.
 * Row O3361, the turn: `other`, the pools he stood in there while ANOTHER attack's hit landed on that tick
 * (his timers are that hit's, as in staysHarm). The plan's order is asked of that hit (ENEMIES-behaviours.md
 * l.27, "apply the highest eligible damage class, then attack before body on a tie, ...; never stack"): one
 * of a class BELOW the pool's, or a body's touch of the pool's own class, is a fault. Of two attacks of one
 * class the plan puts the older first, which the events do not tell, and nothing is asked of it here.
 */
function harmOf(at: string, view: Partial<RunStart>): { faults: string[]; grazed: string[]; ended: string[]; other: string[] } {
  const faults: string[] = [];
  const grazed: string[] = [];
  const ended: string[] = [];
  const other: string[] = [];
  for (const { name, r, rise, pools } of bodyMet(at, view)) {
    for (const pool of pools) {
      const hit = hitOf(r, pool);
      if (hit !== undefined && hit.tick < rise.until) faults.push(`${name}: the pool ${pool.id} landed its hit at ${hit.tick}, ${rise.until - hit.tick} before the safety's end`);
      // The world tick before the first one at or past the safety: he stood in it there, live.
      const last = r.after.findIndex((t) => t.tick >= rise.until) - ONCE;
      const before = r.after[last];
      const first = r.after[last + ONCE];
      if (before === undefined || first === undefined || !before.inside.includes(pool.id) || first.tick > pool.endAt) {
        ended.push(`${name}: ${pool.id}`);
        continue;
      }
      // A hit of its attack that lands on that tick while the pool lies on is a fault with words of its own.
      const liesOn = first.landed > NONE && first.hits.includes(pool.attack) && first.live.includes(pool.id);
      if (liesOn) faults.push(`${name}: the pool ${pool.id} landed a hit at ${first.tick} and lies on after it: a pool that lands once lands once`);
      else if (first.landed > NONE && !first.hits.includes(pool.attack)) {
        const under = first.told.filter((e) => heightOf(e.cls) < heightOf(pool.cls) || (heightOf(e.cls) === heightOf(pool.cls) && e.attack === TOUCH));
        if (under.length > NONE || first.told.length === NONE) faults.push(`${name}: he stood in the pool ${pool.id} (${pool.cls}) at ${before.tick} and at ${first.tick} a hit of ${first.told.map((e) => `${e.attack} (${e.cls})`).join(', ')} landed in its stead: the highest class lands first, an attack before a body`);
        else other.push(`${name}: ${pool.id}, a hit of ${first.told.map((e) => `${e.attack} (${e.cls})`).join(', ')}`);
      } else if (hit === undefined || hit.tick !== first.tick) faults.push(`${name}: he stood in the pool ${pool.id} at ${before.tick}, the safety ends at ${rise.until}, its end is ${pool.endAt}, and ${hit === undefined ? 'it never landed' : `it landed at ${hit.tick}`}`);
      else grazed.push(`${name}: ${pool.id} at ${hit.tick}`);
    }
  }
  return { faults, grazed, ended, other };
}

describe.each(VIEWS)('O3361: the pool a body leaves, none of the land\'s rule, at a knight\'s fall and inside his safety, on the real loop (GAME-PLAN-exact-rules.md l.95, G2); %s', (at, view) => {
  const rides = (): { name: string; r: PoolRide }[] => bodyRides(at, view);
  const met = (): ReturnType<typeof bodyMet> => bodyMet(at, view);

  it('(8) THE MEETING: every knight falls and rises once; on one ride at least a pool that lands once and is none of the land\'s rule lies live at his fall with life left', () => {
    const faults: string[] = [];
    for (const { name, r } of rides()) if (r.fall === null || r.rise === null) faults.push(`${name}: ${r.fall === null ? 'he never fell' : 'he never rose'}`);
    expect(faults, shown(faults)).toEqual([]);
    const names = [...new Set(met().flatMap(({ pools }) => pools.map((p) => p.attack)))];
    expect(met().length, 'no knight fell beside a live pool of a body: the clauses after this one hold nothing').toBeGreaterThan(NONE);
    expect(names, `the pools met: ${names.join(', ')}`).not.toContain(RULE);
  });

  it('(18) row O3498, by name: a pool of those met at (8) is the Venom Toad\'s own, by its card\'s name in the plan, laid in a level of the land that card names', () => {
    const names = [...new Set(met().flatMap(({ pools }) => pools.map((p) => p.attack)))];
    const toads = met().flatMap(({ name, pools }) => pools.filter((p) => p.attack === TOADS_CARD).map((p) => `${name}: ${p.id}`));
    expect(toads.length, `no pool of a Venom Toad was met at a fall; the pools met: ${names.join(', ')}`).toBeGreaterThan(NONE);
    // The rides are named by their level's id, which opens with its land's (src/sim/index.ts, levelId).
    expect(toads.filter((t) => !t.startsWith(`${TOADS_LAND}.`)), shown(toads)).toEqual([]);
  });

  it('(9) G2, "existing pools keep their remaining lives": each such pool lies after the call of his answer as it lay, and on every world tick after it before its end unless its own one hit has landed; on none past its end', () => {
    const faults: string[] = [];
    for (const { name, r, fall, rise, pools } of met()) {
      for (const pool of pools) {
        const now = rise.live.find((p) => p.id === pool.id);
        if (now === undefined) faults.push(`${name}: the pool ${pool.id} (${pool.attack}), ${pool.endAt - fall.tick} ticks from its end at his fall, is off the field after his rise`);
        else if (now.whole !== pool.whole) faults.push(`${name}: the pool ${pool.id} was ${pool.whole} and is ${now.whole}`);
        const hit = hitOf(r, pool);
        const gone = r.after.find((t) => t.tick < pool.endAt && (hit === undefined || t.tick < hit.tick) && !t.live.includes(pool.id));
        const late = r.after.find((t) => t.tick > pool.endAt && t.live.includes(pool.id));
        if (gone !== undefined) faults.push(`${name}: the pool ${pool.id} is off the field at world tick ${gone.tick}, ${pool.endAt - gone.tick} before its end, and no hit of it landed`);
        if (late !== undefined) faults.push(`${name}: the pool ${pool.id} lies yet at world tick ${late.tick}, past its end ${pool.endAt}`);
      }
    }
    expect(met().length).toBeGreaterThan(NONE);
    expect(faults, shown(faults)).toEqual([]);
  });

  it('(10) G2, "harmless to the rider during revive_safety_s": on no world tick before the safety\'s end does a hit land or his health fall; on one ride at least he stands there in such a live pool of his fall and a hit of a mark is turned away', () => {
    const faults: string[] = [];
    const stood: string[] = [];
    for (const { name, r, rise, pools } of met()) {
      const of = pools.map((p) => p.id);
      for (const t of r.after) {
        if (t.tick >= rise.until) continue;
        if (t.landed > NONE || t.hp1 < t.hp0) faults.push(`${name}: world tick ${t.tick}, ${rise.until - t.tick} before the safety's end: ${t.landed} hit(s) landed, ${t.hp0} to ${t.hp1}`);
        if (t.inside.some((id) => of.includes(id)) && t.met > NONE && t.turned === t.met) stood.push(`${name}: tick ${t.tick}`);
      }
    }
    expect(faults, shown(faults)).toEqual([]);
    expect(stood.length, 'no knight stood in a live pool of a body inside the safety: nothing is shown to be turned away').toBeGreaterThan(NONE);
  });

  it('(11) G2, "before it can harm again"; "Graze once to the first eligible rider overlap" (ENEMIES-behaviours.md l.268): no such pool lands a hit before the safety\'s end; one that he stands in on the first world tick at or past it, live, lands its one hit on that tick and lies no more from it', () => {
    const { faults, grazed, ended, other } = harmOf(at, view);
    expect(faults, shown(faults)).toEqual([]);
    // Every pool of a fall is one of the three (row O3361, the turn: `other`); which a view meets is clause (12)'s.
    expect(grazed.length + ended.length + other.length).toBe(met().reduce((sum, { pools }) => sum + pools.length, NONE));
  });
});

describe('O3361: the pool a body leaves harms again; the two views together', () => {
  it('(12) G2, "before it can harm again": at one of the two views at least, on one ride at least, a pool of a body that outlives the safety with him in it lands its one hit on the first world tick at or past the safety\'s end', () => {
    // A witness of the two views together, and no clause of the view: such a pool lives about as long as the
    // safety, so few outlive it with him in them, and a view may meet none. The rides are those of (8) to (11).
    const grazed = VIEWS.flatMap(([at, view]) => harmOf(at, view).grazed.map((g) => `${at}: ${g}`));
    const ended = VIEWS.flatMap(([at, view]) => harmOf(at, view).ended.map((g) => `${at}: ${g}`));
    expect(grazed.length, `no pool of a body landed its hit after the safety at either view; ended inside it or left: ${ended.join('; ')}`).toBeGreaterThan(NONE);
  });
});

/** The rides of the knight of clauses (13) to (17): each is ridden once a view, by the first clause that asks for it. */
const STAYS_RIDDEN = new Map<string, PoolRide>();
function staysRides(at: string, view: Partial<RunStart>): { name: string; r: PoolRide }[] {
  return levelsOf().flatMap((id) => BED_SEEDS.map((seed) => {
    const name = `${id}, seed ${seed}`;
    const key = `${at}: ${name}`;
    let r = STAYS_RIDDEN.get(key);
    if (r === undefined) {
      r = ride(view, seed, id, STAYS, MAKER_BODY);
      STAYS_RIDDEN.set(key, r);
    }
    return { name, r };
  }));
}
/** Of those, the rides on which he fell beside a pool that stays, with life left, and rose; with those pools. */
function staysMet(at: string, view: Partial<RunStart>): { name: string; r: PoolRide; fall: NonNullable<PoolRide['fall']>; rise: NonNullable<PoolRide['rise']>; pools: PoolSeen[] }[] {
  return staysRides(at, view).flatMap(({ name, r }) => {
    if (r.fall === null || r.rise === null) return [];
    const { fall, rise } = r;
    const pools = fall.live.filter((p) => STAYS(p) && p.endAt > rise.tick);
    return pools.length > NONE ? [{ name, r, fall, rise, pools }] : [];
  });
}
/**
 * Clauses (16) and (17), read of one view. Of each pool of a fall that stays:
 *  - `ended`: its life ended before the first world tick at or past the safety's end, or his centre was not
 *    in it on the world tick before that one;
 *  - `grazed`: he stood in it there and a hit of its attack landed on that first tick, the pool lying on;
 *  - `held`: he stood in it there, nothing landed on that tick, and he was never CLEAR of it since his rise:
 *    the overlap may be the one of before his fall, whose one Graze may be spent ("once per rider overlap");
 *  - `other`: he stood in it there and another attack's hit landed on that tick (his timers are that hit's);
 *  - `faults`: he was clear of it after his rise, came into it, stood in it there, and nothing landed on that
 *    tick; or the pool is off the field on the tick its hit landed.
 */
function staysHarm(at: string, view: Partial<RunStart>): { faults: string[]; grazed: string[]; ended: string[]; held: string[]; other: string[] } {
  const faults: string[] = [];
  const grazed: string[] = [];
  const ended: string[] = [];
  const held: string[] = [];
  const other: string[] = [];
  for (const { name, r, rise, pools } of staysMet(at, view)) {
    for (const pool of pools) {
      const last = r.after.findIndex((t) => t.tick >= rise.until) - ONCE;
      const before = r.after[last];
      const first = r.after[last + ONCE];
      if (before === undefined || first === undefined || !before.inside.includes(pool.id) || first.tick > pool.endAt) {
        ended.push(`${name}: ${pool.id}`);
        continue;
      }
      const cleared = r.after.some((t) => t.tick < before.tick && t.clear.includes(pool.id));
      if (first.landed > NONE && first.hits.includes(pool.attack)) {
        if (first.tick < pool.endAt && !first.live.includes(pool.id)) faults.push(`${name}: the pool ${pool.id} landed a hit at ${first.tick} and is off the field, ${pool.endAt - first.tick} before its end: a pool that stays stays`);
        else grazed.push(`${name}: ${pool.id} (${pool.attack}) at ${first.tick}`);
      } else if (first.landed > NONE) other.push(`${name}: ${pool.id}, a hit of ${first.hits.join(', ')}`);
      else if (cleared) faults.push(`${name}: he was clear of the pool ${pool.id} after his rise, stood in it at ${before.tick}, the safety ends at ${rise.until}, its end is ${pool.endAt}, and nothing landed at ${first.tick}`);
      else held.push(`${name}: ${pool.id}`);
    }
  }
  return { faults, grazed, ended, held, other };
}

describe.each(VIEWS)('O3361: a pool that stays and lands again, at a knight\'s fall and inside his safety, on the real loop (GAME-PLAN-exact-rules.md l.95, G2); %s', (at, view) => {
  const met = (): ReturnType<typeof staysMet> => staysMet(at, view);

  it('(13) THE MEETING: on one ride at least a pool that stays and lands again lies live at his fall with life left past the call of his answer', () => {
    const names = [...new Set(met().flatMap(({ pools }) => pools.map((p) => p.attack)))];
    expect(met().length, 'no knight fell beside a live pool that stays: the clauses after this one hold nothing').toBeGreaterThan(NONE);
    expect(names, `the pools met: ${names.join(', ')}`).not.toContain(RULE);
  });

  it('(14) G2, "existing pools keep their remaining lives": each such pool lies after the call of his answer as it lay, and on every world tick after it before its end, a hit of its own landed or not; on none past its end', () => {
    const faults: string[] = [];
    for (const { name, r, fall, rise, pools } of met()) {
      for (const pool of pools) {
        const now = rise.live.find((p) => p.id === pool.id);
        if (now === undefined) faults.push(`${name}: the pool ${pool.id} (${pool.attack}), ${pool.endAt - fall.tick} ticks from its end at his fall, is off the field after his rise`);
        else if (now.whole !== pool.whole) faults.push(`${name}: the pool ${pool.id} was ${pool.whole} and is ${now.whole}`);
        const gone = r.after.find((t) => t.tick < pool.endAt && !t.live.includes(pool.id));
        const late = r.after.find((t) => t.tick > pool.endAt && t.live.includes(pool.id));
        if (gone !== undefined) faults.push(`${name}: the pool ${pool.id} is off the field at world tick ${gone.tick}, ${pool.endAt - gone.tick} before its end`);
        if (late !== undefined) faults.push(`${name}: the pool ${pool.id} lies yet at world tick ${late.tick}, past its end ${pool.endAt}`);
      }
    }
    expect(met().length).toBeGreaterThan(NONE);
    expect(faults, shown(faults)).toEqual([]);
  });

  it('(15) G2, "harmless to the rider during revive_safety_s": on no world tick before the safety\'s end does a hit land or his health fall, on any ride of this knight', () => {
    const faults: string[] = [];
    let rose = NONE;
    for (const { name, r } of staysRides(at, view)) {
      if (r.rise === null || r.fall === null) continue;
      rose += ONCE;
      const { until } = r.rise;
      if (until < r.fall.tick + SAFE) faults.push(`${name}: the safety ends at ${until}, sooner than revive_safety_s after his fall at ${r.fall.tick}`);
      for (const t of r.after) {
        if (t.tick >= until) continue;
        if (t.landed > NONE || t.hp1 < t.hp0) faults.push(`${name}: world tick ${t.tick}, ${until - t.tick} before the safety's end: ${t.landed} hit(s) landed, ${t.hp0} to ${t.hp1}`);
      }
    }
    expect(faults, shown(faults)).toEqual([]);
    expect(rose, 'no knight of these rides fell and rose').toBeGreaterThan(NONE);
  });

  it('(16) G2, "before it can harm again"; "Graze once per rider overlap" (ENEMIES-elites.md l.177): a pool that stays, which he was clear of after his rise and stands in, live, on the world tick before the first at or past the safety\'s end, lands a hit on that first tick and lies on; every pool of a fall is read as one of five', () => {
    const { faults, grazed, ended, held, other } = staysHarm(at, view);
    expect(faults, shown(faults)).toEqual([]);
    expect(grazed.length + ended.length + held.length + other.length).toBe(met().reduce((sum, { pools }) => sum + pools.length, NONE));
  });
});

describe('O3361: a pool that stays, inside the safety and after it; the two views together', () => {
  it('(17) the witnesses of (15) and (16), of the two views TOGETHER: on one ride at least he stands inside the safety in a live pool of his fall that stays and a hit of a mark is met and turned away; on one ride at least such a pool lands a hit on the first world tick at or past the safety\'s end', () => {
    const stood: string[] = [];
    for (const [at, view] of VIEWS) {
      for (const { name, r, rise, pools } of staysMet(at, view)) {
        const of = pools.map((p) => p.id);
        for (const t of r.after) if (t.tick < rise.until && t.inside.some((id) => of.includes(id)) && t.met > NONE && t.turned === t.met) stood.push(`${at}: ${name}: tick ${t.tick}`);
      }
    }
    const read = VIEWS.map(([at, view]) => ({ at, ...staysHarm(at, view) }));
    const grazed = read.flatMap((v) => v.grazed.map((g) => `${v.at}: ${g}`));
    const rest = read.map((v) => `${v.at}: ${v.ended.length} ended or left, ${v.held.length} never clear of, ${v.other.length} under another's hit`);
    expect(stood.length, 'no knight stood inside the safety in a live pool of his fall that stays: nothing is shown to be turned away').toBeGreaterThan(NONE);
    expect(grazed.length, `no pool that stays landed a hit after the safety at either view; ${rest.join('; ')}`).toBeGreaterThan(NONE);
  });
});
