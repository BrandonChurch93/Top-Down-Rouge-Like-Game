// The Roast Haunch on the real loop: the food of the field, ridden on a level of the first land that holds
// a fight (work/OWED.md, row O1940, the last thing of the first land not yet ridden; my own pick, rule 24 (6)).
// THE PLAN'S WORDS (game-plan/BALANCE-build.md):
//   l.122: "Roast Haunch | `food_heal` = 30 HP of missing health, not a percent; no bonus from regen ... |
//     One opportunity every `food_every_s` = 70 wave s. Odd opportunities place a food breakable; even
//     opportunities mark the next eligible regular in stable order. If no eligible mark appears within
//     `food_carrier_fallback_s` = 10 wave s, place a food breakable at the first legal location instead. |
//     `food_field_cap` = 3 reserved+loose."
//   l.130: "A special food breakable gives food only ... Eligible carrier means a natural, payout-eligible
//     ordinary regular, not a scripted helper, summoned no-loot body, elite, boss or Plunderer."
//   l.132: "Food due while its limit is full skips that scheduled opportunity. ... No tactical or food
//     source is created by time spent in a fight with the wave clock stopped."
//   game-plan/BALANCE-feel.md l.193: "`pickup_collect_radius_L` ...: touch/absorb radius for ... direct
//     floor pickups (food, chests, magnet orb, bomb)."
// THE RIDES: the first level of the first land whose table names a fight, the knight kept alive: a half of
// its length on the bed's first seed, its whole length on the second (so that the fight's hold of the wave
// clock may be met). THE RIDER is the bed's fighter with one thing more, his own and no rule: while he would steer
// or say nothing he steers at the nearest loose food, and with none loose at the nearest food breakable.
// Two rides of his on the bed's two seeds, where the food is the field's own; and THE STAGE, a third ride
// on the bed's first seed, a half of the level, on which THE TEST'S HAND, by the contract's own door for it (`field.place`), just
// before the field's `collect` of a step, puts food at the knight's feet: when none lies loose, a while has
// run since its last round (the length of `food_carrier_fallback_s`: the stage's own choice of a while the
// data names, no rule of the food) and his health is whole or short by the heal or more, on a few steps in a
// row, as many foods as the cap leaves room for while his health is short, and one where it is whole. So
// the stage meets by its build a heal of the whole amount, a heal the missing health cuts short, and a food
// that lies in his touch where he misses nothing.
// THE RULING OF O1949 (the lead's, Dec 11, 2026, 8:00 AM MT, quoted by the field's cure 6f30c7fa: "RULED YES
// on the plans own line ... a knight who misses nothing leaves the Roast Haunch lying"; the plan's line is
// game-plan/GAME-PLAN-systems.md l.132, "Pickups stay on the ground until taken; they never time out, so a
// heal can be saved for later (D12)"). This file was written over a field that took every food in his touch,
// and its stage laid one "taken at full health"; turned to the ruling Dec 12, 2026: the touch asks what the
// ruling says, and the stage's food at full health is the food LEFT LYING, taken later where he is short.
// OVER A FIELD WITHOUT THAT CURE the touch's clause and the last test are red on the stage, as they should be.
// THE WATCH stands on four doors of the real modules (the field's `collect`, `drop` and `hitProp`, the
// rider's `heal`); it calls each real door with what it was given and writes nothing of the state.
// WHAT IS ASKED of each ride, one clause a test (see the tests' own names):
//   the ride is whole;
//   l.122, the heal: every heal of a food is asked inside the field's `collect`, of `food_heal`, and gives
//     the lesser of that and the health missing, no more ("not a percent; no bonus from regen");
//   the touch (feel l.193) and the ruling of O1949: a heal is asked of every food within the touch of the
//     knight as `collect` begins; as many of them are gone and told as heals gave health; one whose heal
//     gave none lies where it lay, untold; a food out of his touch lies where it lay;
//   the loop's word of a heal: one `riderHealed` of the food for each heal that gave health, of what it gave;
//   l.130, "gives food only": a food breakable broken (by a weapon's hit, `hitProp`, or at the knight's
//     touch in `collect`) is told broken at its place and leaves one food of `food_heal` within its own
//     circle, and no coin there;
//   l.122, "One opportunity every `food_every_s`": the food sources of the field (a food breakable, a food
//     a body left) are no more, by any step, than the opportunities the wave clock has reached;
//   l.122, "Odd opportunities place a food breakable": the first food source of a ride is a breakable;
//   l.122 and l.130, the carrier: a food a body left came of a regular of the enemies, no Plunderer, of no
//     other body, killed with credit, after the second opportunity, one food of `food_heal`;
//   l.132, "No ... food source is created by time spent in a fight": no food breakable is first seen where
//     the wave clock stood over the two steps before;
//   every food that comes to lie comes of one of those: a body's leaving, a breakable gone, the hand;
//   l.122, the cap (the two rides the hand has no part in): food breakables and loose foods are never more
//     than `food_field_cap`.
// And of the rides together: a food was touched; the stage met its three heals, a food left lying at full
// health, and one left so that was taken later ("saved for later").
// NOT HELD HERE: the mark itself and its ten seconds (the field's own bag is not read: a carrier's food is
// seen as it falls); a skipped opportunity at the cap; "in stable order"; the breakable's place (off the
// screen, tests/sim/field); what breaks a breakable (the field's pick: a weapon's hit, the knight's touch); the on-kill
// cap; a food in the band of a locked ring (the hand lays none there); other lands; anything painted or heard.
// No number of the game is typed: the heal, the cap, the clock and the touch are the data's, the level the
// table's, the seeds the bed's, every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { PICKUP, PROP } from '../../../src/sim/field/index';
import { STEER_GRID, ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, Enemy, InputBody, LevelId, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
const FOUR = TWO + TWO;
/** How many of a clause's finds are printed. */
const SAID = FOUR + TWO;
/** The room of a sum of floats: the test's own, no number of the game. */
const ROOM = Math.sqrt(Number.EPSILON);

/** l.122: the heal, the clock of the opportunities in steps, the cap. */
const HEAL = data.number('food_heal');
const EVERY = ticksOf(data.number('food_every_s'));
const CAP = data.number('food_field_cap');
/** BALANCE-feel.md l.193: the touch. */
const TOUCH = data.number('pickup_collect_radius_L');
/** The stage's while between two rounds of its hand: a length the data names, the stage's own choice. */
const WHILE = ticksOf(data.number('food_carrier_fallback_s'));
/** The steps in a row of one round of the hand: the stage's own. */
const ROUND = FOUR;
/** The plan's word of the role that carries no food (l.130). */
const PLUNDERER = 'Plunderer';

/** The first land's rows that hold a fight; the first of them is ridden. */
const LAND = data.tables.levels[NONE]!;
const LEVELS: readonly LevelId[] = LAND.levels
  .filter((row) => row.fights.length > NONE)
  .map((row) => levelId({ land: LAND.number, level: row.level }))
  .slice(NONE, ONCE);
const LEVEL = LEVELS[NONE]!;

interface At { x: number; y: number }
/** A loose food as a step saw it. */
interface Food { id: number; x: number; y: number; amount: number }
/** A food breakable as a step saw it. */
interface Crate { id: number; x: number; y: number; r: number }
const foodsOf = (state: State): Food[] => state.field.pickups.filter((p) => p.kind === PICKUP.food).map((p) => ({ id: p.id, x: p.pos.x, y: p.pos.y, amount: p.amount }));
const cratesOf = (state: State): Crate[] => state.field.props.filter((p) => p.kind === PROP.food).map((p) => ({ id: p.id, x: p.pos.x, y: p.pos.y, r: p.radius }));
const far = (a: At, b: At): number => hypot(a.x - b.x, a.y - b.y);
/** Whether a place lies in the knight's touch, as the field asks it: the squares compared. */
const inTouch = (p: At, him: At): boolean => (p.x - him.x) * (p.x - him.x) + (p.y - him.y) * (p.y - him.y) <= TOUCH * TOUCH;
const ringLocked = (state: State): boolean => state.boss?.ring?.locked === true;
const eventsOf = (ctx: Ctx): readonly SimEvent[] => (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];

/**
 * The rider of this file: the bed's fighter, who steers at the nearest loose food, and with none loose at
 * the nearest food breakable, while he would steer or say nothing. With neither on the field his inputs
 * are the fighter's own. A rider's reading and no rule: he writes nothing.
 */
class FoodSeeker implements BedRider {
  private readonly fighter = new FightRider();
  /** The askings he steered at a food or a food breakable on. */
  sought = NONE;

  inputs(state: State): InputBody[] {
    const said = this.fighter.inputs(state);
    const steers = said.length === NONE || (said.length === ONCE && said[NONE]!.type === 'steer');
    if (state.run.overlay !== null || !steers) return said;
    const him = state.rider.pos;
    const loose: At[] = foodsOf(state);
    const marks = loose.length > NONE ? loose : cratesOf(state);
    let near: At | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const p of marks) {
      const d = far(p, him);
      if (d < least) {
        least = d;
        near = p;
      }
    }
    if (near === null || least === NONE) return said;
    this.sought += ONCE;
    // `+ NONE` so that no minus zero goes into an input, as the bed's steers.
    return [{ type: 'steer', x: Math.round(((near.x - him.x) / least) * STEER_GRID) + NONE, y: Math.round(((near.y - him.y) / least) * STEER_GRID) + NONE }];
  }
}

/** One heal of a food: the step; what was asked; the knight's health before it, his most, his health after; what the door said it gave; whether it was asked inside the field's `collect`. */
interface Heal { tick: number; amount: number; before: number; max: number; after: number; got: number; inCollect: boolean }
/** One food source of the field: the step it was seen on, the wave clock then, and what it is. */
interface Source { tick: number; wave: number; kind: 'breakable' | 'carrier' }
/** What the watch saw of one ride. */
interface Seen {
  heals: Heal[]; sources: Source[];
  /** Foods told taken; food breakables broken by a weapon's hit, at the knight's touch in a `collect`, and gone by neither; foods the hand laid; steps the wave clock was held on; the most food breakables and loose foods on one step. */
  told: number; hits: number; breaks: number; cleared: number; laid: number; held: number; most: number;
  /** The ruling of O1949: foods that lay in his touch through a call and were left; of those, the ones gone in a later call. */
  left: number; saved: number;
  /** The clauses' finds, each a line. */
  touch: string[]; word: string[]; broke: string[]; carrier: string[]; hold: string[]; stray: string[]; cap: string[];
}

/** The real modules with the watch on the field's `collect` and `drop` and on the rider's `heal`. `hand`, where given, is called just before the real `collect` and tells the ids of the foods it laid. */
function watched(hand?: (state: State, ctx: Ctx, real: Modules) => number[]): { modules: Modules; seen: Seen } {
  const real = buildModules();
  const seen: Seen = {
    heals: [], sources: [], told: NONE, hits: NONE, breaks: NONE, cleared: NONE, laid: NONE, held: NONE, most: NONE, left: NONE, saved: NONE,
    touch: [], word: [], broke: [], carrier: [], hold: [], stray: [], cap: [],
  };
  /** The heals of the `collect` that runs; null outside one. */
  let inCall: Heal[] | null = null;
  /** The foods and the food breakables as the last `collect` left them; null before the first. */
  let foodsWere: Map<number, Food> | null = null;
  let cratesWere = new Map<number, Crate>();
  /** The food breakables ever seen. */
  const known = new Set<number>();
  /** The foods that lay in his touch through a call and were left lying (the ruling of O1949). */
  const lying = new Set<number>();
  /** The foods a body's leaving laid, and the hand's, since the last `collect` ended. */
  let dropped = new Set<number>();
  /** The wave clock as the last `collect`s began, the latest last. */
  const waves: number[] = [];
  /** A food breakable first seen: a food source of the field; none is made while the wave clock stands. */
  const sight = (c: Crate, tick: number, wave: number): void => {
    if (known.has(c.id)) return;
    known.add(c.id);
    seen.sources.push({ tick, wave, kind: 'breakable' });
    const two = waves.at(-TWO);
    if (two !== undefined && wave <= two) seen.hold.push(`the step ${tick}: the food breakable ${c.id} is first seen; the wave clock stands at ${wave}, as it stood two steps before`);
  };
  /** THE BREAK of a food breakable in a call: told broken at its place; one food of the heal, of those the call laid, within its circle (it is taken from the list); no coin there. */
  const breakOf = (tick: number, c: Crate, born: Food[], coins: ReadonlySet<number>, state: State, news: readonly SimEvent[]): void => {
    if (!news.some((event) => event.type === 'propBroken' && event.pos.x === c.x && event.pos.y === c.y)) seen.broke.push(`the step ${tick}: the food breakable ${c.id} at ${c.x},${c.y} is gone in the call and no break is told at its place`);
    const at = born.findIndex((p) => far(p, c) <= c.r + ROOM);
    if (at < NONE) seen.broke.push(`the step ${tick}: the food breakable ${c.id} at ${c.x},${c.y} is gone in the call and no food came to lie within its circle (${c.r})`);
    else {
      const [food] = born.splice(at, ONCE);
      if (food!.amount !== HEAL) seen.broke.push(`the step ${tick}: the food breakable ${c.id} left a food of ${food!.amount}; the data's heal is ${HEAL}`);
    }
    const gold = state.field.coins.filter((coin) => !coins.has(coin.id) && far(coin.pos, c) <= c.r + ROOM);
    if (gold.length > NONE) seen.broke.push(`the step ${tick}: the food breakable ${c.id} is gone in the call and ${gold.length} coins came to lie within its circle`);
  };
  const hit = real.field.hitProp;
  const modules: Modules = {
    ...real,
    rider: {
      ...real.rider,
      heal(state: State, ctx: Ctx, amount: number, source: string): number {
        const before = state.rider.hp;
        const max = state.rider.maxHp;
        const got = real.rider.heal(state, ctx, amount, source);
        if (source === PICKUP.food) {
          const heal: Heal = { tick: state.clock.tick, amount, before, max, after: state.rider.hp, got, inCollect: inCall !== null };
          seen.heals.push(heal);
          inCall?.push(heal);
        }
        return got;
      },
    },
    field: {
      ...real.field,
      ...(hit === undefined ? {} : {
        hitProp(state: State, ctx: Ctx, propId: number, by: Parameters<NonNullable<Modules['field']['hitProp']>>[3]): boolean {
          const tick = state.clock.tick;
          const crate = cratesOf(state).find((c) => c.id === propId);
          const were = new Set(foodsOf(state).map((p) => p.id));
          const coins = new Set(state.field.coins.map((c) => c.id));
          const from = eventsOf(ctx).length;
          const broke = hit(state, ctx, propId, by);
          if (crate === undefined) return broke;
          sight(crate, tick, state.clock.wave);
          if (cratesOf(state).some((c) => c.id === propId)) {
            if (broke) seen.broke.push(`the step ${tick}: a weapon's hit on the food breakable ${crate.id} is said to break it, and it stands`);
            return broke;
          }
          seen.hits += ONCE;
          cratesWere.delete(crate.id);
          const born = foodsOf(state).filter((p) => !were.has(p.id));
          for (const p of born) dropped.add(p.id);
          breakOf(tick, crate, born, coins, state, eventsOf(ctx).slice(from));
          if (born.length > NONE) seen.stray.push(`the step ${tick}: ${born.length} foods came to lie in a weapon's hit on the food breakable ${crate.id} beside its own`);
          return broke;
        },
      }),
      drop(state: State, ctx: Ctx, from: Enemy, credit: boolean): void {
        const were = new Set(foodsOf(state).map((p) => p.id));
        real.field.drop(state, ctx, from, credit);
        const born = foodsOf(state).filter((p) => !were.has(p.id));
        const tick = state.clock.tick;
        const wave = state.clock.wave;
        for (const p of born) {
          dropped.add(p.id);
          seen.sources.push({ tick, wave, kind: 'carrier' });
          const faults = [
            credit ? '' : 'it left with no credit',
            from.form === 'regular' ? '' : `its form is ${from.form}`,
            from.owner === 'enemies' ? '' : `its owner is ${from.owner}`,
            from.role !== PLUNDERER ? '' : `its role is ${from.role}`,
            from.parent === undefined ? '' : `it came of the body ${from.parent}`,
            wave >= TWO * EVERY ? '' : `the wave clock stood at ${wave}, before the second opportunity (${TWO * EVERY})`,
            p.amount === HEAL ? '' : `the food is of ${p.amount}; the data's heal is ${HEAL}`,
          ].filter((line) => line !== '');
          if (faults.length > NONE) seen.carrier.push(`the step ${tick}, the body ${from.id} (${from.role}) left the food ${p.id}: ${faults.join('; ')}`);
        }
        if (born.length > ONCE) seen.carrier.push(`the step ${tick}, the body ${from.id} (${from.role}) left ${born.length} foods`);
      },
      collect(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        const wave = state.clock.wave;
        if (state.clock.held !== 'none') seen.held += ONCE;
        const laid = hand === undefined ? [] : hand(state, ctx, real);
        seen.laid += laid.length;
        for (const id of laid) dropped.add(id);
        const him = { x: state.rider.pos.x, y: state.rider.pos.y };
        const foods = foodsOf(state);
        const crates = cratesOf(state);
        const coins = new Set(state.field.coins.map((c) => c.id));
        seen.most = Math.max(seen.most, foods.length + crates.length);
        if (hand === undefined && foods.length + crates.length > CAP) seen.cap.push(`the step ${tick}: ${crates.length} food breakables and ${foods.length} loose foods; the cap is ${CAP}`);

        // SINCE THE LAST `collect`: the food breakables first seen, those gone, and the foods that came to lie.
        for (const c of crates) sight(c, tick, wave);
        const gone = [...cratesWere.values()].filter((c) => !crates.some((d) => d.id === c.id));
        seen.cleared += gone.length;
        if (foodsWere !== null) {
          const came = foods.filter((p) => !foodsWere!.has(p.id) && !dropped.has(p.id));
          if (came.length > gone.length) seen.stray.push(`the step ${tick}: ${came.length} foods came to lie since the last collect (${came.map((p) => `${p.id} at ${p.x},${p.y}`).join('; ')}) that no body's leaving laid; ${gone.length} food breakables went in that time`);
        }
        dropped = new Set();
        waves.push(wave);

        // THE CALL. The field takes nothing but in a live run, of a living knight (its own first lines).
        const works = state.run.phase === 'live' && state.rider.hp > NONE;
        const from = eventsOf(ctx).length;
        const heals: Heal[] = [];
        inCall = heals;
        real.field.collect(state, ctx);
        inCall = null;
        const news = eventsOf(ctx).slice(from);
        const after = foodsOf(state);
        const cratesAfter = cratesOf(state);

        // THE TOUCH, by the ruling of O1949: a heal is asked of every food within his touch; as many of them are
        // gone and told as heals gave health; one left lies where it lay; a food out of his touch lies where it lay.
        const taken: Food[] = [];
        let near = NONE;
        for (const b of foods) {
          const a = after.find((p) => p.id === b.id);
          const within = inTouch(b, him);
          if (within && works) near += ONCE;
          if (a === undefined) taken.push(b);
          if (!within && a === undefined) seen.touch.push(`the step ${tick}: the food ${b.id} lay ${far(b, him)} from the knight, out of his touch (${TOUCH}), and is gone`);
          else if (a !== undefined && (a.x !== b.x || a.y !== b.y)) seen.touch.push(`the step ${tick}: the food ${b.id} lay at ${b.x},${b.y}, ${within ? 'within' : 'out of'} his touch, was left, and lies at ${a.x},${a.y}`);
          if (within && works && a !== undefined && !lying.has(b.id)) {
            lying.add(b.id);
            seen.left += ONCE;
          }
          if (a === undefined && lying.delete(b.id)) seen.saved += ONCE;
        }
        const told = news.flatMap((event) => (event.type === 'pickupCollected' && event.kind === PICKUP.food ? [event] : []));
        seen.told += told.length;
        const fed = heals.filter((h) => h.got > NONE).length;
        if (heals.length !== near) seen.touch.push(`the step ${tick}: ${near} foods lay within his touch (${TOUCH}) as the call began; ${heals.length} heals were asked`);
        if (taken.length !== fed || told.length !== taken.length) seen.touch.push(`the step ${tick}: ${taken.length} foods are gone in the call; ${fed} heals gave health, ${told.length} foods were told taken`);
        for (const event of told) {
          if (!taken.some((b) => b.x === event.pos.x && b.y === event.pos.y && b.amount === event.amount)) seen.touch.push(`the step ${tick}: a food of ${event.amount} is told taken at ${event.pos.x},${event.pos.y}, where no food that went lay`);
        }

        // THE LOOP'S WORD OF A HEAL: one for each heal that gave health, of what it gave, in their order.
        const words = news.flatMap((event) => (event.type === 'riderHealed' && event.source === PICKUP.food ? [event.amount] : []));
        const gave = heals.filter((h) => h.got > NONE).map((h) => h.got);
        if (words.length !== gave.length || words.some((amount, i) => Math.abs(amount - gave[i]!) > ROOM)) seen.word.push(`the step ${tick}: the heals of the call gave ${gave.join(', ') || 'none'}; the loop was told ${words.join(', ') || 'none'}`);

        // THE BREAK at the knight's touch: as a weapon's hit, see breakOf.
        const broken = crates.filter((c) => !cratesAfter.some((d) => d.id === c.id));
        seen.breaks += broken.length;
        const born = after.filter((p) => !foods.some((b) => b.id === p.id) && !dropped.has(p.id));
        for (const c of broken) breakOf(tick, c, born, coins, state, news);
        if (born.length > NONE) seen.stray.push(`the step ${tick}: ${born.length} foods came to lie in the call (${born.map((p) => `${p.id} at ${p.x},${p.y}`).join('; ')}) that no body's leaving and no breakable's break laid`);

        foodsWere = new Map(after.map((p) => [p.id, p]));
        cratesWere = new Map(cratesAfter.map((c) => [c.id, c]));
        // A food a body's leaving laid inside the call is known by now: the set begins anew for the time to the next call.
        dropped = new Set();
      },
    },
  };
  return { modules, seen };
}

/**
 * The stage's hand: when no food lies loose, the stage's while has run since its last round, and his health
 * is whole or short by the heal or more, on ROUND steps in a row it lays food at the knight's feet by the
 * contract's door: as many as the cap leaves room for (the loose foods and the food breakables counted)
 * while his health is short, and one where it is whole, which ends the round. No ring locked. By the ruling
 * of O1949 the foods he has no need of lie where the hand laid them, and are his where he is short again.
 */
function handOf(): (state: State, ctx: Ctx, real: Modules) => number[] {
  /** The step the hand may begin a round on; the steps left of the round that runs. */
  let next = NONE;
  let left = NONE;
  return (state, ctx, real) => {
    const tick = state.clock.tick;
    if (state.run.phase !== 'live' || state.rider.hp <= NONE || ringLocked(state)) return [];
    const missing = state.rider.maxHp - state.rider.hp;
    if (left === NONE && tick >= next && foodsOf(state).length === NONE && (missing <= NONE || missing >= HEAL)) left = ROUND;
    if (left === NONE) return [];
    const him = state.rider.pos;
    const were = new Set(foodsOf(state).map((p) => p.id));
    const full = missing <= NONE;
    // The cap is kept by the hand too: a food breakable that breaks where the loose foods are at the cap lays none (the field's placePickup).
    const room = Math.max(NONE, CAP - foodsOf(state).length - cratesOf(state).length);
    for (let n = NONE; n < Math.min(room, full ? ONCE : CAP); n++) real.field.place(state, ctx, { kind: 'pickup', pos: { x: him.x, y: him.y }, pickup: PICKUP.food, amount: HEAL });
    left = full ? NONE : left - ONCE;
    if (left === NONE) next = tick + WHILE;
    return foodsOf(state).filter((p) => !were.has(p.id)).map((p) => p.id);
  };
}

/** The bed's start with the level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
function startOn(level: LevelId): RunStart {
  return { ...start, level, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
}
/** The steps of a ride: the level's whole length, or a half of it. Bounds, no figures of the rule. */
const WHOLE = ticksOf(data.level(LEVEL).lengthS);
const HALF = Math.floor(WHOLE / TWO);

interface Ride { how: string; seed: number; hand: boolean; steps: number; seen: Seen; run: BedRun; sought: number }
function ride(how: string, seed: number, hand: boolean, steps: number): Ride {
  const watch = watched(hand ? handOf() : undefined);
  const rider = new FoodSeeker();
  const run = bedRun(`the food on ${LEVEL}, ${how}, seed ${seed}`, seed, rider, { start: startOn(LEVEL), capSteps: steps, modules: watch.modules });
  return { how, seed, hand, steps, seen: watch.seen, run, sought: rider.sought };
}
const RIDES: readonly Ride[] = [
  ride('the field\'s own food, a half of the level', BED_SEEDS[NONE]!, false, HALF),
  ride('the field\'s own food, the whole level', BED_SEEDS[ONCE]!, false, WHOLE),
  ride('the stage, food laid by the test\'s hand, a half of the level', BED_SEEDS[NONE]!, true, HALF),
];

/** The three heals: of the whole amount, cut short by the health missing, of none. */
const whole = (s: Seen): number => s.heals.filter((h) => h.got >= HEAL - ROOM).length;
const short = (s: Seen): number => s.heals.filter((h) => h.got > NONE && h.got < HEAL - ROOM).length;
const none = (s: Seen): number => s.heals.filter((h) => h.got === NONE).length;
/** A clause with no finds; else its first lines. */
function clear(lines: readonly string[], what: string): void {
  expect(lines.length, `${what}: ${lines.length} found\n${lines.slice(NONE, SAID).join('\n')}`).toBe(NONE);
}

describe('the plan\'s words of the Roast Haunch', () => {
  it('are a heal, a clock of the opportunities, a cap, a touch and the carrier\'s wait, none of them none; and the first land holds a level with a fight', () => {
    for (const n of [HEAL, EVERY, CAP, TOUCH, WHILE]) expect(n).toBeGreaterThan(NONE);
    expect(LEVELS.length).toBe(ONCE);
    expect(HALF).toBeGreaterThan(TWO * EVERY);
  });
});

describe.each(RIDES)(`the Roast Haunch on ${LEVEL}: $how, seed $seed`, ({ how, seed, hand, steps, seen, run, sought }) => {
  it('the ride is whole: it ran its steps and the bed\'s guards find no fault, but for what the hand\'s writing of the state brings', () => {
    console.log([
      `the Roast Haunch on ${LEVEL}, ${how}, seed ${seed}: ${run.steps} steps, ${sought} askings steered at food; steps the wave clock was held on ${seen.held}`,
      `  food sources of the field ${seen.sources.length} (${seen.sources.map((s) => `${s.kind} on ${s.tick}, wave ${s.wave}`).join('; ') || 'none'}); the clock of the opportunities ${EVERY}`,
      `  food breakables broken by a weapon's hit ${seen.hits}, at the knight's touch ${seen.breaks}, gone by neither ${seen.cleared}; foods the hand laid ${seen.laid}; foods told taken ${seen.told}; the most on one step ${seen.most} (the cap ${CAP})`,
      `  heals ${seen.heals.length}: of the whole amount ${whole(seen)}, cut short ${short(seen)}, of none ${none(seen)}; foods left lying in his touch ${seen.left}, of them taken later ${seen.saved}; the knight's least health before a heal ${seen.heals.length > NONE ? Math.min(...seen.heals.map((h) => h.before)) : 'no heal'}`,
    ].join('\n'));
    expect(run.steps).toBe(steps);
    if (!hand) expect(run.faults).toEqual([]);
  });

  it('l.122, "`food_heal` ... of missing health, not a percent; no bonus from regen": every heal of a food is asked inside the field\'s collect, of the data\'s heal, and gives the lesser of that and the health missing, and his health rises by what it gave', () => {
    clear(seen.heals.flatMap((h) => {
      const due = Math.max(NONE, Math.min(HEAL, h.max - h.before));
      const faults = [
        h.inCollect ? '' : 'asked outside the field\'s collect',
        h.amount === HEAL ? '' : `asked of ${h.amount}; the data's heal is ${HEAL}`,
        Math.abs(h.got - due) <= ROOM ? '' : `it gave ${h.got}; his health was ${h.before} of ${h.max}, so ${due} was due`,
        Math.abs(h.after - h.before - h.got) <= ROOM ? '' : `his health went from ${h.before} to ${h.after}; it gave ${h.got}`,
      ].filter((line) => line !== '');
      return faults.length > NONE ? [`the step ${h.tick}: ${faults.join('; ')}`] : [];
    }), 'a heal of a food that is not the plan\'s');
  });

  it('BALANCE-feel.md l.193, the touch, and the ruling of O1949 (GAME-PLAN-systems.md l.132, "a heal can be saved for later"): a heal is asked of every food within the touch of the knight as collect begins; as many are gone and told as heals gave health; one whose heal gave none lies where it lay; a food out of his touch lies where it lay', () => {
    clear(seen.touch, 'a touch that is not the plan\'s');
  });

  it('the loop\'s word: one `riderHealed` of the food for each heal that gave health, of what it gave, and none for a heal that gave none', () => {
    clear(seen.word, 'a heal the loop was told otherwise');
  });

  it('l.130, "A special food breakable gives food only": a food breakable broken, by a weapon\'s hit or at the knight\'s touch, is told broken at its place and leaves one food of the data\'s heal within its own circle, and no coin there', () => {
    clear(seen.broke, 'a break of a food breakable that is not the plan\'s');
  });

  it('l.122, "One opportunity every `food_every_s` = 70 wave s": by any step the food sources of the field are no more than the opportunities the wave clock has reached', () => {
    clear(seen.sources.flatMap((s, i) => (s.wave >= (i + ONCE) * EVERY ? [] : [`the food source ${i + ONCE} of the ride (a ${s.kind}) is seen on the step ${s.tick}, the wave clock at ${s.wave}; ${i + ONCE} opportunities are due at ${(i + ONCE) * EVERY}`])), 'a food source before its opportunity');
  });

  it('l.122, "Odd opportunities place a food breakable": the first food source of a ride is a breakable', () => {
    const first = seen.sources[NONE];
    expect(first === undefined ? 'breakable' : first.kind).toBe('breakable');
  });

  it('l.122 and l.130, the carrier: a food a body left came of a regular of the enemies, no Plunderer, of no other body, killed with credit, after the second opportunity; one food of the data\'s heal', () => {
    clear(seen.carrier, 'a carrier of food that is not the plan\'s');
  });

  it('l.132, "No tactical or food source is created by time spent in a fight with the wave clock stopped": no food breakable is first seen where the wave clock stood over the two steps before', () => {
    clear(seen.hold, 'a food breakable made while the wave clock stood');
  });

  it('every food that comes to lie comes of a body\'s leaving, of a food breakable that went, or of the hand', () => {
    clear(seen.stray, 'a food of no source');
  });

  it('l.122, "`food_field_cap` = 3 reserved+loose": food breakables and loose foods are never more than the cap (read on the rides the hand has no part in: the watch writes no find of it on the stage)', () => {
    clear(seen.cap, 'more food on the field than its cap');
  });
});

describe('the rides of the Roast Haunch together', () => {
  it('a food was touched; and the stage met a heal of the whole amount, a heal cut short, a food left lying where he misses nothing, and one left so that was his later', () => {
    const stage = RIDES.filter((r) => r.hand);
    console.log(`the three rides: foods told taken ${RIDES.map((r) => r.seen.told).join(', ')}; not asked: food sources of the field ${RIDES.map((r) => r.seen.sources.length).join(', ')}, of them carriers ${RIDES.map((r) => r.seen.sources.filter((s) => s.kind === 'carrier').length).join(', ')}; breaks by a weapon's hit ${RIDES.map((r) => r.seen.hits).join(', ')}, at the knight's touch ${RIDES.map((r) => r.seen.breaks).join(', ')}; steps held ${RIDES.map((r) => r.seen.held).join(', ')}`);
    expect(RIDES.reduce((n, r) => n + r.seen.told, NONE)).toBeGreaterThan(NONE);
    for (const r of stage) {
      expect(whole(r.seen)).toBeGreaterThan(NONE);
      expect(short(r.seen)).toBeGreaterThan(NONE);
      expect(none(r.seen)).toBeGreaterThan(NONE);
      expect(r.seen.left).toBeGreaterThan(NONE);
      expect(r.seen.saved).toBeGreaterThan(NONE);
    }
  });
});
